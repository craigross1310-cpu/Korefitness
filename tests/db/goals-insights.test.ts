import { afterAll, describe, expect, it } from "vitest";
import { PLAN, asUser, cleanup, createSession, createUser, pool, rpc, sql } from "./helpers";

const pastSessions: string[] = [];

afterAll(async () => {
  if (pastSessions.length) await sql(`delete from class_sessions where id = any($1)`, [pastSessions]);
  await cleanup();
  await pool.end();
});

const goal = (userId: string, title: string, start: number, target: number, lowerIsBetter = false) =>
  rpc(userId, "save_goal", [null, title, "strength", "kg", start, target, lowerIsBetter, null]);

/** Mark the member as having attended a class `daysAgo` days ago. */
async function attended(userId: string, daysAgo: number) {
  const [s] = await sql<{ id: string }>(
    `insert into class_sessions (class_id, session_date, starts_at, ends_at, capacity, is_one_off, title)
     values ('00000000-0000-4000-8000-000000000001', (now() - make_interval(days => $1))::date,
             now() - make_interval(days => $1), now() - make_interval(days => $1) + interval '45 minutes', 16, true, 'Past test')
     returning id`,
    [daysAgo],
  );
  pastSessions.push(s.id);
  await sql(`insert into bookings (session_id, user_id, status) values ($1, $2, 'attended')`, [s.id, userId]);
}

describe("goals", () => {
  it("members create and edit their own goals; others can't see or change them", async () => {
    const a = await createUser({ plan: PLAN.four });
    const b = await createUser({ plan: PLAN.four });
    const created = await goal(a.id, "Deadlift 100 kg", 70, 100);
    expect(created.ok, JSON.stringify(created)).toBe(true);
    const id = (created as { rows: { save_goal: string }[] }).rows[0].save_goal;

    const mine = await asUser(a.id, (c) => c.query(`select title, current_value from member_goals`).then((r) => r.rows));
    expect(mine).toEqual([{ title: "Deadlift 100 kg", current_value: "70.00" }]);
    const theirs = await asUser(b.id, (c) => c.query(`select 1 from member_goals where id = $1`, [id]).then((r) => r.rows));
    expect(theirs).toHaveLength(0);

    expect(await rpc(b.id, "save_goal", [id, "Hijacked", "strength", "kg", 1, 2, false, null]))
      .toMatchObject({ ok: false, error: "goal_not_found" });
    expect(await rpc(a.id, "save_goal", [id, "Deadlift 110 kg", "strength", "kg", 70, 110, false, null]))
      .toMatchObject({ ok: true });
    const [g] = await sql<{ title: string; target_value: string }>(`select title, target_value from member_goals where id = $1`, [id]);
    expect(g).toEqual({ title: "Deadlift 110 kg", target_value: "110.00" });
  });

  it("members cannot write to goal tables directly", async () => {
    const a = await createUser({ plan: PLAN.four });
    const res = await asUser(a.id, (c) =>
      c.query(`insert into member_goals (user_id, title) values ($1, 'Sneaky')`, [a.id]).then(() => "ok", (e: Error) => e.message),
    );
    expect(res).toMatch(/permission denied/);
  });

  it("limits members to six active goals", async () => {
    const a = await createUser({ plan: PLAN.four });
    for (let i = 1; i <= 6; i++) expect((await goal(a.id, `Goal ${i}`, 0, 10)).ok).toBe(true);
    expect(await goal(a.id, "Goal 7", 0, 10)).toMatchObject({ ok: false, error: "too_many_goals" });
  });
});

describe("weekly check-ins", () => {
  it("records goal progress, auto-completes goals and tells the member", async () => {
    const a = await createUser({ plan: PLAN.four });
    const lift = (await goal(a.id, "Deadlift 100 kg", 70, 100)) as { rows: { save_goal: string }[] };
    const weight = (await goal(a.id, "Get to 80 kg", 84, 80, true)) as { rows: { save_goal: string }[] };
    const liftId = lift.rows[0].save_goal;
    const weightId = weight.rows[0].save_goal;

    const res = await rpc(a.id, "submit_check_in", [8200, 5, 2.5, 3, 79.6, "Good week", null,
      JSON.stringify([{ goal_id: liftId, value: 85 }, { goal_id: weightId, value: 79.6 }])]);
    expect(res.ok, JSON.stringify(res)).toBe(true);

    const goals = await sql<{ id: string; current_value: string; status: string }>(
      `select id, current_value, status from member_goals where user_id = $1`, [a.id]);
    expect(goals.find((g) => g.id === liftId)).toMatchObject({ current_value: "85.00", status: "active" });
    expect(goals.find((g) => g.id === weightId)).toMatchObject({ current_value: "79.60", status: "achieved" });
    expect(await sql(`select 1 from goal_progress where user_id = $1`, [a.id])).toHaveLength(2);
    const notes = await sql<{ payload: { goal_title: string } }>(
      `select payload from notifications where user_id = $1 and type = 'goal_achieved'`, [a.id]);
    expect(notes.map((n) => n.payload.goal_title)).toEqual(["Get to 80 kg"]);
  });

  it("resubmitting in the same week updates the one check-in", async () => {
    const a = await createUser({ plan: PLAN.four });
    await rpc(a.id, "submit_check_in", [4000, 2, 1.5, 1, null, "First", null, "[]"]);
    await rpc(a.id, "submit_check_in", [9000, 6, 2.5, 3, null, "Second", null, "[]"]);
    const rows = await sql<{ avg_daily_steps: number; protein_days: number; water_litres: string; sessions_completed: number; wins: string }>(
      `select avg_daily_steps, protein_days, water_litres, sessions_completed, wins from check_ins where user_id = $1`, [a.id]);
    expect(rows).toEqual([{ avg_daily_steps: 9000, protein_days: 6, water_litres: "2.5", sessions_completed: 3, wins: "Second" }]);
  });

  it("rejects missing or impossible numbers", async () => {
    const a = await createUser({ plan: PLAN.four });
    for (const bad of [[8000, 8, 2, 3], [-1, 3, 2, 3], [8000, 3, 12, 3], [8000, 3, 2, null]]) {
      expect(await rpc(a.id, "submit_check_in", [...bad, null, null, null, "[]"]))
        .toMatchObject({ ok: false, error: "invalid_check_in" });
    }
  });

  it("Sunday reminders go to members who haven't checked in yet, once a week", async () => {
    const [done, pending] = await Promise.all([createUser({ plan: PLAN.four }), createUser({ plan: PLAN.three })]);
    await rpc(done.id, "submit_check_in", [8000, 4, 2, 3, null, null, null, "[]"]);
    await sql(`select public.enqueue_check_in_reminders()`);
    await sql(`select public.enqueue_check_in_reminders()`);
    const count = async (u: string) => (await sql(`select 1 from notifications where user_id = $1 and type = 'check_in_reminder'`, [u])).length;
    expect(await count(done.id)).toBe(0);
    expect(await count(pending.id)).toBe(1);
    expect(await rpc(pending.id, "enqueue_check_in_reminders", [])).toMatchObject({ ok: false });
  });

  it("only the member and the owner can read a check-in; only the owner can reply", async () => {
    const a = await createUser({ plan: PLAN.four });
    const other = await createUser({ plan: PLAN.four });
    const admin = await createUser({ admin: true });
    const sub = (await rpc(a.id, "submit_check_in", [6000, 3, 2, 2, null, null, "Sore knees", "[]"])) as { rows: { submit_check_in: string }[] };
    const id = sub.rows[0].submit_check_in;

    const peek = (u: string) => asUser(u, (c) => c.query(`select 1 from check_ins where id = $1`, [id]).then((r) => r.rows.length));
    expect(await peek(a.id)).toBe(1);
    expect(await peek(other.id)).toBe(0);
    expect(await peek(admin.id)).toBe(1);

    expect(await rpc(a.id, "admin_reply_check_in", [id, "Self reply"])).toMatchObject({ ok: false, error: "not_authorised" });
    expect(await rpc(admin.id, "admin_reply_check_in", [id, "   "])).toMatchObject({ ok: false, error: "reply_required" });
    expect(await rpc(admin.id, "admin_reply_check_in", [id, "Ice and rest — see you Monday."])).toMatchObject({ ok: true });

    const [row] = await sql<{ coach_reply: string; coach_id: string }>(`select coach_reply, coach_id from check_ins where id = $1`, [id]);
    expect(row).toEqual({ coach_reply: "Ice and rest — see you Monday.", coach_id: admin.id });
    expect(await sql(`select 1 from notifications where user_id = $1 and type = 'check_in_reply'`, [a.id])).toHaveLength(1);

    // Once the coach has replied, the member can't rewrite that week.
    expect(await rpc(a.id, "submit_check_in", [9000, 7, 3, 4, null, null, null, "[]"]))
      .toMatchObject({ ok: false, error: "check_in_locked" });
  });
});

describe("churn risk and insights (owner only)", () => {
  it("members can't call the owner analytics", async () => {
    const a = await createUser({ plan: PLAN.four });
    expect(await rpc(a.id, "admin_churn_risk")).toMatchObject({ ok: false, error: "not_authorised" });
    expect(await rpc(a.id, "admin_insights")).toMatchObject({ ok: false, error: "not_authorised" });
    expect(await rpc(null, "admin_churn_risk")).toMatchObject({ ok: false });
  });

  it("flags a member who has stopped coming and leaves a regular alone", async () => {
    const admin = await createUser({ admin: true });
    const lapsed = await createUser({ plan: PLAN.unlimited });
    const regular = await createUser({ plan: PLAN.unlimited });
    await sql(`update subscriptions set started_at = now() - interval '120 days' where user_id = any($1)`, [[lapsed.id, regular.id]]);
    for (const d of [30, 33, 36, 40, 44, 48]) await attended(lapsed.id, d);
    for (const d of [2, 5, 9, 12, 16, 19, 23, 26, 31, 37, 44, 51]) await attended(regular.id, d);
    const upcoming = await createSession({ weekday: 3 });
    expect((await rpc(regular.id, "book_session", [upcoming])).ok).toBe(true);

    const res = await rpc(admin.id, "admin_churn_risk");
    expect(res.ok, JSON.stringify(res)).toBe(true);
    type Row = { user_id: string; level: string; score: number; reasons: string[]; days_since_visit: number };
    const rows = (res as { rows: Row[] }).rows;
    const l = rows.find((r) => r.user_id === lapsed.id)!;
    const r = rows.find((x) => x.user_id === regular.id)!;

    expect(l.level).toBe("high");
    expect(l.days_since_visit).toBe(30);
    expect(l.reasons).toEqual(expect.arrayContaining(["No class in 30 days", "Attendance down 100% on last month", "Nothing booked"]));
    expect(r).toMatchObject({ level: "low", score: 0, reasons: [] });
  });

  it("scores a scheduled cancellation and a failing payment", async () => {
    const admin = await createUser({ admin: true });
    const leaving = await createUser({ plan: PLAN.four });
    const failing = await createUser({ plan: PLAN.four });
    await sql(`update subscriptions set started_at = now() - interval '200 days', cancel_at_period_end = true where user_id = $1`, [leaving.id]);
    await sql(`update subscriptions set started_at = now() - interval '200 days', status = 'past_due' where user_id = $1`, [failing.id]);
    await attended(leaving.id, 3);
    await attended(failing.id, 3);

    const rows = ((await rpc(admin.id, "admin_churn_risk")) as { rows: { user_id: string; reasons: string[]; score: number }[] }).rows;
    expect(rows.find((r) => r.user_id === leaving.id)!.reasons).toContain("Cancelling at the end of this period");
    expect(rows.find((r) => r.user_id === failing.id)!.reasons).toContain("Payment failing");
    expect(rows.find((r) => r.user_id === leaving.id)!.score).toBeGreaterThanOrEqual(45);
    // Owners and staff are never scored.
    expect(rows.some((r) => r.user_id === admin.id)).toBe(false);
  });

  it("returns the business summary to the owner", async () => {
    const admin = await createUser({ admin: true });
    const res = (await rpc(admin.id, "admin_insights")) as { ok: true; rows: { admin_insights: Record<string, unknown> }[] };
    expect(res.ok).toBe(true);
    const s = res.rows[0].admin_insights;
    expect(Object.keys(s)).toEqual(expect.arrayContaining([
      "revenue_by_month", "members_by_month", "active_members", "mrr_pence", "churn_rate_90d", "slot_fill", "check_ins_awaiting_reply",
    ]));
    expect(s.revenue_by_month).toHaveLength(6);
  });

  it("turns 4-weekly prices into monthly revenue (13 payments a year)", async () => {
    const [{ m }] = await sql<{ m: string }>(`select round(public.monthly_pence(12500, 'week', 4)) as m`);
    expect(Number(m)).toBe(13542); // £125 × 13 ÷ 12
    const [{ y }] = await sql<{ y: string }>(`select round(public.monthly_pence(120000, 'year', 1)) as y`);
    expect(Number(y)).toBe(10000);
    const admin = await createUser({ admin: true });
    const before = (await rpc(admin.id, "admin_overview_stats")) as { rows: { admin_overview_stats: { mrr_pence: number } }[] };
    await createUser({ plan: PLAN.unlimited });
    const after = (await rpc(admin.id, "admin_overview_stats")) as { rows: { admin_overview_stats: { mrr_pence: number } }[] };
    expect(after.rows[0].admin_overview_stats.mrr_pence - before.rows[0].admin_overview_stats.mrr_pence).toBeGreaterThanOrEqual(13541);
    expect(after.rows[0].admin_overview_stats.mrr_pence - before.rows[0].admin_overview_stats.mrr_pence).toBeLessThanOrEqual(13542);
  });
});
