import { afterAll, describe, expect, it } from "vitest";
import { CLASS, PLAN, asUser, cleanup, createSession, createUser, pool, rpc, session, sql } from "./helpers";

afterAll(async () => {
  await cleanup();
  await pool.end();
});

describe("membership restrictions", () => {
  // Small Group Training (kore-unlimited) books everything. Group Training
  // (kore-four) and 3 Sessions a Week (kore-three) book everything except
  // small group PT.
  const cases: Array<[string, keyof typeof CLASS, number, boolean]> = [
    [PLAN.unlimited, "large", 1, true], [PLAN.unlimited, "pt", 2, true], [PLAN.unlimited, "saturday", 6, true],
    [PLAN.four, "large", 1, true], [PLAN.four, "pt", 2, false], [PLAN.four, "pt", 4, false], [PLAN.four, "saturday", 6, true],
    [PLAN.three, "large", 3, true], [PLAN.three, "pt", 4, false], [PLAN.three, "saturday", 6, true],
  ];

  it.each(cases)("%s booking %s on weekday %i → allowed=%s", async (plan, cls, weekday, allowed) => {
    const user = await createUser({ plan });
    const s = await createSession({ weekday, classId: CLASS[cls] });
    const res = await rpc(user.id, "book_session", [s]);
    if (allowed) {
      expect(res.ok, JSON.stringify(res)).toBe(true);
    } else {
      expect(res).toMatchObject({ ok: false, error: "not_included_in_plan" });
    }
  });

  it("3 Sessions a Week allows three bookings per Monday–Sunday week", async () => {
    await sql(`update gym_settings set booking_window_days = 28`);
    try {
      const user = await createUser({ plan: PLAN.three });
      const week = await Promise.all([1, 3, 5, 6].map((weekday) => createSession({ weekday, weeksAhead: 1, sameWeek: true })));
      const first = await rpc(user.id, "book_session", [week[0]]);
      expect(first.ok).toBe(true);
      expect((await rpc(user.id, "book_session", [week[1]])).ok).toBe(true);
      expect((await rpc(user.id, "book_session", [week[2]])).ok).toBe(true);
      expect(await rpc(user.id, "book_session", [week[3]])).toMatchObject({ ok: false, error: "weekly_limit_reached" });
      expect(await rpc(user.id, "join_waitlist", [week[3]])).toMatchObject({ ok: false });

      // The following week starts a fresh allowance.
      const next = await createSession({ weekday: 1, weeksAhead: 2, sameWeek: true });
      expect((await rpc(user.id, "book_session", [next])).ok).toBe(true);

      // Cancelling one frees a session up again.
      await rpc(user.id, "cancel_booking", [(first as { rows: Array<{ id: string }> }).rows[0].id]);
      expect((await rpc(user.id, "book_session", [week[3]])).ok).toBe(true);
    } finally {
      await sql(`update gym_settings set booking_window_days = 14`);
    }
  });

  it("other memberships have no weekly limit", async () => {
    const user = await createUser({ plan: PLAN.four });
    const week = await Promise.all([1, 2, 3, 4, 5].map((weekday) => createSession({ weekday, weeksAhead: 1, hour: "18:00", sameWeek: true })));
    for (const s of week) expect((await rpc(user.id, "book_session", [s])).ok).toBe(true);
  });

  it("blocks members with no membership", async () => {
    const user = await createUser({ plan: null });
    const s = await createSession({ weekday: 1 });
    expect(await rpc(user.id, "book_session", [s])).toMatchObject({ ok: false, error: "no_active_membership" });
  });

  it("blocks members whose payment has failed (past_due)", async () => {
    const user = await createUser({ plan: PLAN.unlimited });
    await sql(`update subscriptions set status = 'past_due' where user_id = $1`, [user.id]);
    const s = await createSession({ weekday: 2 });
    expect(await rpc(user.id, "book_session", [s])).toMatchObject({ ok: false, error: "payment_issue" });
  });

  it("blocks cancelled subscriptions and suspended accounts", async () => {
    const cancelled = await createUser({ plan: PLAN.unlimited });
    await sql(`update subscriptions set status = 'canceled' where user_id = $1`, [cancelled.id]);
    const suspended = await createUser({ plan: PLAN.unlimited, status: "suspended" });
    const s = await createSession({ weekday: 3 });
    expect(await rpc(cancelled.id, "book_session", [s])).toMatchObject({ ok: false, error: "no_active_membership" });
    expect(await rpc(suspended.id, "book_session", [s])).toMatchObject({ ok: false, error: "account_suspended" });
  });

  it("blocks bookings outside the booking window and unauthenticated calls", async () => {
    const user = await createUser({ plan: PLAN.unlimited });
    const far = await createSession({ weekday: 1, weeksAhead: 4 });
    expect(await rpc(user.id, "book_session", [far])).toMatchObject({ ok: false, error: "outside_booking_window" });
    const anon = await rpc(null, "book_session", [far]);
    expect(anon.ok).toBe(false);
  });
});

describe("capacity, duplicates and cancellation", () => {
  it("prevents duplicate bookings for the same class", async () => {
    const user = await createUser({ plan: PLAN.unlimited });
    const s = await createSession({ weekday: 2 });
    expect((await rpc(user.id, "book_session", [s])).ok).toBe(true);
    expect(await rpc(user.id, "book_session", [s])).toMatchObject({ ok: false, error: "already_booked" });
    expect((await session(s)).booked_count).toBe(1);
  });

  it("never exceeds capacity and releases spaces on cancellation", async () => {
    const s = await createSession({ weekday: 4, capacity: 3 });
    const users = await Promise.all([1, 2, 3, 4].map(() => createUser({ plan: PLAN.unlimited })));
    for (const u of users.slice(0, 3)) expect((await rpc(u.id, "book_session", [s])).ok).toBe(true);
    expect(await rpc(users[3].id, "book_session", [s])).toMatchObject({ ok: false, error: "class_full" });
    expect(await session(s)).toMatchObject({ booked_count: 3, capacity: 3 });

    const [booking] = await sql<{ id: string }>(
      `select id from bookings where session_id = $1 and user_id = $2`, [s, users[0].id]);
    // another member cannot cancel someone else's booking
    expect(await rpc(users[1].id, "cancel_booking", [booking.id])).toMatchObject({ ok: false, error: "booking_not_found" });
    expect((await rpc(users[0].id, "cancel_booking", [booking.id])).ok).toBe(true);
    expect((await session(s)).booked_count).toBe(2);
    expect((await rpc(users[3].id, "book_session", [s])).ok).toBe(true);
    expect((await session(s)).booked_count).toBe(3);
  });

  it("lets a member re-book after cancelling", async () => {
    const user = await createUser({ plan: PLAN.unlimited });
    const s = await createSession({ weekday: 5 });
    const first = await rpc(user.id, "book_session", [s]);
    const id = (first as { rows: Array<{ id: string }> }).rows[0].id;
    expect((await rpc(user.id, "cancel_booking", [id])).ok).toBe(true);
    expect((await rpc(user.id, "book_session", [s])).ok).toBe(true);
  });

  it("only one of many simultaneous attempts gets the final space", async () => {
    const s = await createSession({ weekday: 6, capacity: 30 });
    const fillers = await Promise.all(Array.from({ length: 29 }, () => createUser({ plan: PLAN.unlimited })));
    for (const u of fillers) expect((await rpc(u.id, "book_session", [s])).ok).toBe(true);

    const racers = await Promise.all(Array.from({ length: 20 }, () => createUser({ plan: PLAN.unlimited })));
    const results = await Promise.all(racers.map((u) => rpc(u.id, "book_session", [s])));
    const wins = results.filter((r) => r.ok);
    const fulls = results.filter((r) => !r.ok && r.error === "class_full");
    expect(wins).toHaveLength(1);
    expect(fulls).toHaveLength(19);
    expect(await session(s)).toMatchObject({ booked_count: 30, capacity: 30 });
    const [{ count }] = await sql<{ count: string }>(
      `select count(*) from bookings where session_id = $1 and status <> 'cancelled'`, [s]);
    expect(Number(count)).toBe(30);
  });

  it("the same member double-clicking concurrently gets exactly one booking", async () => {
    const user = await createUser({ plan: PLAN.unlimited });
    const s = await createSession({ weekday: 1 });
    const results = await Promise.all(Array.from({ length: 8 }, () => rpc(user.id, "book_session", [s])));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect((await session(s)).booked_count).toBe(1);
  });

  it("respects the cancellation cut-off", async () => {
    const user = await createUser({ plan: PLAN.unlimited });
    const isoToday = ((new Date().getDay() + 6) % 7) + 1;
    const s = await createSession({ weekday: (isoToday % 7) + 1, weeksAhead: 0 }); // tomorrow
    const res = await rpc(user.id, "book_session", [s]);
    const id = (res as { rows: Array<{ id: string }> }).rows[0].id;
    await sql(`update gym_settings set cancellation_cutoff_minutes = 2880`);
    try {
      expect(await rpc(user.id, "cancel_booking", [id])).toMatchObject({ ok: false, error: "cancellation_window_closed" });
    } finally {
      await sql(`update gym_settings set cancellation_cutoff_minutes = 0`);
    }
  });
});

describe("waiting list", () => {
  it("joins when full, auto-promotes in order when a space frees up", async () => {
    const s = await createSession({ weekday: 2, capacity: 1 });
    const [a, b, c] = await Promise.all([1, 2, 3].map(() => createUser({ plan: PLAN.unlimited })));
    const booking = await rpc(a.id, "book_session", [s]);
    expect(booking.ok).toBe(true);
    expect(await rpc(b.id, "book_session", [s])).toMatchObject({ ok: false, error: "class_full" });

    const jb = await rpc(b.id, "join_waitlist", [s]);
    const jc = await rpc(c.id, "join_waitlist", [s]);
    expect(jb.ok && jb.rows[0].join_waitlist.position).toBe(1);
    expect(jc.ok && jc.rows[0].join_waitlist.position).toBe(2);
    expect(await rpc(b.id, "join_waitlist", [s])).toMatchObject({ ok: false, error: "already_on_waitlist" });
    expect((await session(s)).waitlist_count).toBe(2);

    const bookingId = (booking as { rows: Array<{ id: string }> }).rows[0].id;
    expect((await rpc(a.id, "cancel_booking", [bookingId])).ok).toBe(true);

    const live = await sql<{ user_id: string; source: string }>(
      `select user_id, source from bookings where session_id = $1 and status = 'confirmed'`, [s]);
    expect(live).toEqual([{ user_id: b.id, source: "waitlist" }]);
    expect(await session(s)).toMatchObject({ booked_count: 1, waitlist_count: 1 });

    const notes = await sql<{ type: string }>(
      `select type from notifications where user_id = $1 and type like 'waitlist%' order by created_at`, [b.id]);
    expect(notes.map((n) => n.type)).toEqual(["waitlist_joined", "waitlist_promoted"]);
  });

  it("refuses waitlist when spaces are available or the class isn't in the plan", async () => {
    const s = await createSession({ weekday: 2, capacity: 5, classId: CLASS.pt });
    const u = await createUser({ plan: PLAN.unlimited });
    expect(await rpc(u.id, "join_waitlist", [s])).toMatchObject({ ok: false, error: "spaces_available" });
    const three = await createUser({ plan: PLAN.three });
    expect(await rpc(three.id, "join_waitlist", [s])).toMatchObject({ ok: false, error: "not_included_in_plan" });
  });

  it("skips waiting members who are no longer eligible", async () => {
    const s = await createSession({ weekday: 1, capacity: 1 });
    const [a, lapsed, ok] = await Promise.all([1, 2, 3].map(() => createUser({ plan: PLAN.unlimited })));
    const booking = await rpc(a.id, "book_session", [s]);
    await rpc(lapsed.id, "join_waitlist", [s]);
    await rpc(ok.id, "join_waitlist", [s]);
    await sql(`update subscriptions set status = 'canceled' where user_id = $1`, [lapsed.id]);
    await rpc(a.id, "cancel_booking", [(booking as { rows: Array<{ id: string }> }).rows[0].id]);
    const live = await sql<{ user_id: string }>(
      `select user_id from bookings where session_id = $1 and status = 'confirmed'`, [s]);
    expect(live.map((r) => r.user_id)).toEqual([ok.id]);
  });
});

describe("notifications are created by database events", () => {
  it("booking + cancellation produce confirmation emails", async () => {
    const u = await createUser({ plan: PLAN.unlimited });
    const s = await createSession({ weekday: 4 });
    const b = await rpc(u.id, "book_session", [s]);
    await rpc(u.id, "cancel_booking", [(b as { rows: Array<{ id: string }> }).rows[0].id]);
    const notes = await sql<{ type: string; payload: { class_name: string; time_label: string } }>(
      `select type, payload from notifications where user_id = $1 and type like 'booking_%' order by created_at`, [u.id]);
    expect(notes.map((n) => n.type)).toEqual(["booking_confirmed", "booking_cancelled"]);
    expect(notes[0].payload.class_name).toBe("Test session");
    expect(notes[0].payload.time_label).toBe("12:00");
  });

  it("payment and subscription changes enqueue emails", async () => {
    const u = await createUser({ plan: PLAN.unlimited });
    const [sub] = await sql<{ id: string }>(`select id from subscriptions where user_id = $1`, [u.id]);
    await sql(`insert into payments (user_id, subscription_id, amount_pence, status, billing_reason, stripe_invoice_id)
               values ($1, $2::uuid, 12500, 'failed', 'subscription_cycle', 'in_test_' || $2::text)`, [u.id, sub.id]);
    await sql(`update payments set status = 'paid' where subscription_id = $1`, [sub.id]);
    await sql(`update subscriptions set status = 'canceled' where id = $1`, [sub.id]);
    const types = (await sql<{ type: string }>(
      `select type from notifications where user_id = $1 order by created_at`, [u.id])).map((r) => r.type);
    expect(types).toEqual(["membership_activated", "payment_failed", "subscription_renewed", "membership_ended"]);
  });

  it("claim_notifications hands each row to exactly one worker", async () => {
    const u = await createUser({ plan: PLAN.unlimited });
    const s = await createSession({ weekday: 5 });
    await rpc(u.id, "book_session", [s]);
    const [a, b] = await Promise.all([
      sql<{ id: string }>(`select id from claim_notifications(1000)`),
      sql<{ id: string }>(`select id from claim_notifications(1000)`),
    ]);
    const ids = [...a, ...b].map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    await sql(`update notifications set status = 'sent' where id = any($1)`, [ids]);
  });
});

describe("row level security", () => {
  it("members only see their own bookings and profile", async () => {
    const [a, b] = await Promise.all([createUser({ plan: PLAN.unlimited }), createUser({ plan: PLAN.unlimited })]);
    const s = await createSession({ weekday: 2 });
    await rpc(a.id, "book_session", [s]);
    await rpc(b.id, "book_session", [s]);
    const seen = await asUser(a.id, (c) => c.query(`select user_id from bookings where session_id = $1`, [s]));
    expect(seen.rows.map((r) => r.user_id)).toEqual([a.id]);
    const profiles = await asUser(a.id, (c) => c.query(`select id from profiles`));
    expect(profiles.rows.map((r) => r.id)).toEqual([a.id]);
    const subs = await asUser(a.id, (c) => c.query(`select user_id from subscriptions`));
    expect(subs.rows.every((r) => r.user_id === a.id)).toBe(true);
  });

  it("members cannot promote themselves, insert bookings directly or edit sessions", async () => {
    const a = await createUser({ plan: PLAN.three });
    await expect(asUser(a.id, (c) => c.query(`update profiles set role = 'admin' where id = $1`, [a.id]))).rejects.toThrow(/permission denied/);
    const s = await createSession({ weekday: 2 });
    await expect(asUser(a.id, (c) => c.query(`insert into bookings (session_id, user_id) values ($1, $2)`, [s, a.id]))).rejects.toThrow(/permission denied/);
    await expect(asUser(a.id, (c) => c.query(`update class_sessions set capacity = 999 where id = $1`, [s]))).rejects.toThrow(/permission denied/);
    await expect(asUser(a.id, (c) => c.query(`insert into subscriptions (user_id, plan_id, status) select $1, id, 'active' from membership_plans limit 1`, [a.id]))).rejects.toThrow(/permission denied/);
    // can still edit their own allowed details
    await asUser(a.id, (c) => c.query(`update profiles set full_name = 'Renamed', phone = '07000' where id = $1`, [a.id]));
    const [p] = await sql<{ full_name: string; role: string }>(`select full_name, role from profiles where id = $1`, [a.id]);
    expect(p).toEqual({ full_name: "Renamed", role: "member" });
  });

  it("members cannot call admin or internal functions", async () => {
    const a = await createUser({ plan: PLAN.unlimited });
    const s = await createSession({ weekday: 2 });
    expect(await rpc(a.id, "admin_cancel_session", [s, "x", true])).toMatchObject({ ok: false, error: "not_authorised" });
    expect(await rpc(a.id, "admin_overview_stats")).toMatchObject({ ok: false, error: "not_authorised" });
    const internal = await rpc(a.id, "process_waitlist", [s]);
    expect(internal.ok).toBe(false);
    expect((internal as { error: string }).error).toMatch(/permission denied/);
    const claim = await rpc(a.id, "claim_notifications", [10]);
    expect(claim.ok).toBe(false);
  });

  it("anonymous visitors can read the timetable and plans but no personal data", async () => {
    const sessions = await asUser(null, (c) => c.query(`select id from class_sessions limit 1`));
    expect(sessions.rows.length).toBe(1);
    const plans = await asUser(null, (c) => c.query(`select slug from membership_plans`));
    expect(plans.rows.length).toBeGreaterThanOrEqual(3);
    const profiles = await asUser(null, (c) => c.query(`select id from profiles`).catch(() => ({ rows: [] })));
    expect(profiles.rows.length).toBe(0);
    const bookings = await asUser(null, (c) => c.query(`select id from bookings`).catch(() => ({ rows: [] })));
    expect(bookings.rows.length).toBe(0);
  });

  it("admins can read everything", async () => {
    const admin = await createUser({ admin: true });
    const m = await createUser({ plan: PLAN.unlimited });
    const res = await asUser(admin.id, (c) => c.query(`select id from profiles where id = $1`, [m.id]));
    expect(res.rows.length).toBe(1);
    const stats = await rpc(admin.id, "admin_overview_stats");
    expect(stats.ok).toBe(true);
  });
});
