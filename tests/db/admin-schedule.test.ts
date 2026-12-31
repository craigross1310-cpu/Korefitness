import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PLAN, cleanup, createSession, createUser, pool, rpc, session, sql } from "./helpers";

const CLASS_ID = "00000000-0000-4000-8000-000000000001";
let admin: { id: string };
const schedules: string[] = [];

beforeAll(async () => {
  admin = await createUser({ admin: true, name: "Owner" });
});

afterAll(async () => {
  if (schedules.length) {
    await sql(`delete from class_sessions where schedule_id = any($1)`, [schedules]);
    await sql(`delete from class_schedules where id = any($1)`, [schedules]);
  }
  await sql(`delete from class_sessions where schedule_id is null and not is_one_off and title is null
             and cancellation_reason in ('Class moved to a different day','Class temporarily paused','Class removed from the timetable')
             and created_at > now() - interval '1 hour'`);
  await cleanup();
  await pool.end();
});

async function createSchedule(weekday: number, time: string, capacity = 16) {
  const res = await rpc(admin.id, "admin_create_schedule", [CLASS_ID, weekday, time, 45, capacity, null, null]);
  expect(res.ok, JSON.stringify(res)).toBe(true);
  const id = (res as { rows: Array<{ id: string }> }).rows[0].id;
  schedules.push(id);
  return id;
}

async function sessionsOf(scheduleId: string) {
  return sql<{ id: string; local: string; status: string; capacity: number; booked_count: number }>(
    `select id, to_char(starts_at at time zone 'Europe/London', 'ID HH24:MI') as local, status, capacity, booked_count
       from class_sessions where schedule_id = $1 and starts_at > now() order by starts_at`,
    [scheduleId],
  );
}

describe("admin schedule management", () => {
  it("creating a weekly slot generates upcoming sessions", async () => {
    const id = await createSchedule(7, "10:00"); // Sunday — none at launch
    const rows = await sessionsOf(id);
    expect(rows.length).toBeGreaterThanOrEqual(3);
    expect(rows.every((r) => r.local === "7 10:00")).toBe(true);
  });

  it("changing Tuesday 18:00 → 19:00 moves sessions, keeps bookings, notifies members", async () => {
    const id = await createSchedule(2, "18:30");
    const [first] = await sessionsOf(id);
    const member = await createUser({ plan: PLAN.unlimited });
    expect((await rpc(member.id, "book_session", [first.id])).ok).toBe(true);

    const res = await rpc(admin.id, "admin_update_schedule", [id, 2, "19:00", 45, 16, null, null, true]);
    expect(res.ok, JSON.stringify(res)).toBe(true);

    const rows = await sessionsOf(id);
    expect(rows.every((r) => r.local === "2 19:00")).toBe(true);
    expect(rows.find((r) => r.id === first.id)?.booked_count).toBe(1);

    const notes = await sql<{ type: string; payload: { time_label: string; previous_time_label: string } }>(
      `select type, payload from notifications where user_id = $1 and type = 'class_time_changed'`, [member.id]);
    expect(notes).toHaveLength(1);
    expect(notes[0].payload).toMatchObject({ time_label: "19:00", previous_time_label: "18:30" });
  });

  it("notifications can be suppressed by the admin", async () => {
    const id = await createSchedule(4, "19:30");
    const [first] = await sessionsOf(id);
    const member = await createUser({ plan: PLAN.unlimited });
    await rpc(member.id, "book_session", [first.id]);
    await rpc(admin.id, "admin_update_schedule", [id, 4, "20:00", 45, 16, null, null, false]);
    const notes = await sql(`select 1 from notifications where user_id = $1 and type = 'class_time_changed'`, [member.id]);
    expect(notes).toHaveLength(0);
  });

  it("changing the day cancels booked sessions (with notice) and creates new ones", async () => {
    const id = await createSchedule(1, "12:15");
    const [first, second] = await sessionsOf(id);
    const member = await createUser({ plan: PLAN.unlimited });
    await rpc(member.id, "book_session", [first.id]);

    const res = await rpc(admin.id, "admin_update_schedule", [id, 3, "12:15", 45, 16, null, null, true]);
    expect(res.ok, JSON.stringify(res)).toBe(true);
    expect((res as { rows: Array<{ admin_update_schedule: { cancelled: number } }> }).rows[0].admin_update_schedule.cancelled).toBe(1);

    expect((await session(first.id)).status).toBe("cancelled");
    expect(await sql(`select 1 from class_sessions where id = $1`, [second.id])).toHaveLength(0); // empty → removed
    const rows = await sessionsOf(id);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.local === "3 12:15")).toBe(true);
    const [booking] = await sql<{ status: string; cancelled_by: string }>(
      `select status, cancelled_by from bookings where session_id = $1`, [first.id]);
    expect(booking).toEqual({ status: "cancelled", cancelled_by: "system" });
    const types = (await sql<{ type: string }>(`select type from notifications where user_id = $1`, [member.id])).map((r) => r.type);
    expect(types).toContain("class_cancelled");
    expect(types).not.toContain("booking_cancelled");
  });

  it("future-dated changes keep the current slot until the effective date", async () => {
    const id = await createSchedule(5, "17:00");
    const before = await sessionsOf(id);
    const effective = await sql<{ d: string }>(
      `select to_char((now() at time zone 'Europe/London')::date + 8, 'YYYY-MM-DD') as d`);
    const res = await rpc(admin.id, "admin_update_schedule", [id, 5, "17:30", 45, 16, effective[0].d, null, true]);
    expect(res.ok, JSON.stringify(res)).toBe(true);
    const newId = (res as { rows: Array<{ admin_update_schedule: { schedule_id: string } }> }).rows[0].admin_update_schedule.schedule_id;
    schedules.push(newId);
    expect(newId).not.toBe(id);
    const oldRows = await sessionsOf(id);
    const newRows = await sessionsOf(newId);
    expect(oldRows.every((r) => r.local === "5 17:00")).toBe(true);
    expect(newRows.every((r) => r.local === "5 17:30")).toBe(true);
    expect(oldRows.length + newRows.length).toBeGreaterThanOrEqual(before.length);
    const [{ effective_until }] = await sql<{ effective_until: string }>(
      `select to_char(effective_until, 'YYYY-MM-DD') as effective_until from class_schedules where id = $1`, [id]);
    expect(effective_until < effective[0].d).toBe(true);
  });

  it("capacity changes apply to upcoming sessions and fill from the waiting list", async () => {
    const id = await createSchedule(6, "11:00", 1);
    const [first] = await sessionsOf(id);
    const [a, b] = await Promise.all([createUser({ plan: PLAN.unlimited }), createUser({ plan: PLAN.unlimited })]);
    await rpc(a.id, "book_session", [first.id]);
    await rpc(b.id, "join_waitlist", [first.id]);
    await rpc(admin.id, "admin_update_schedule", [id, 6, "11:00", 45, 30, null, null, true]);
    expect(await session(first.id)).toMatchObject({ capacity: 30, booked_count: 2, waitlist_count: 0 });
  });

  it("pausing removes upcoming sessions; resuming restores them", async () => {
    const id = await createSchedule(3, "20:00");
    expect((await sessionsOf(id)).length).toBeGreaterThan(0);
    await rpc(admin.id, "admin_set_schedule_active", [id, false, true]);
    expect(await sessionsOf(id)).toHaveLength(0);
    await rpc(admin.id, "admin_set_schedule_active", [id, true, true]);
    expect((await sessionsOf(id)).length).toBeGreaterThan(0);
  });

  it("cancelling and reinstating a single class", async () => {
    const s = await createSession({ weekday: 2 });
    const member = await createUser({ plan: PLAN.unlimited });
    await rpc(member.id, "book_session", [s]);
    await rpc(admin.id, "admin_cancel_session", [s, "Coach unwell", true]);
    expect(await session(s)).toMatchObject({ status: "cancelled", booked_count: 0 });
    expect(await rpc(member.id, "book_session", [s])).toMatchObject({ ok: false, error: "class_cancelled" });
    const [n] = await sql<{ payload: { reason: string } }>(
      `select payload from notifications where user_id = $1 and type = 'class_cancelled'`, [member.id]);
    expect(n.payload.reason).toBe("Coach unwell");
    await rpc(admin.id, "admin_reinstate_session", [s]);
    expect((await rpc(member.id, "book_session", [s])).ok).toBe(true);
  });

  it("one-off classes and admin booking overrides", async () => {
    const at = await sql<{ t: string }>(`select (now() + interval '3 days')::text as t`);
    const res = await rpc(admin.id, "admin_create_session", [CLASS_ID, at[0].t, 60, 1, "Christmas Special", null]);
    expect(res.ok).toBe(true);
    const id = (res as { rows: Array<{ id: string }> }).rows[0].id;
    const [a, b, noPlan] = await Promise.all([
      createUser({ plan: PLAN.unlimited }), createUser({ plan: PLAN.unlimited }), createUser({ plan: null }),
    ]);
    expect((await rpc(admin.id, "admin_add_booking", [id, a.id, false])).ok).toBe(true);
    expect(await rpc(admin.id, "admin_add_booking", [id, b.id, false])).toMatchObject({ ok: false, error: "class_full" });
    expect((await rpc(admin.id, "admin_add_booking", [id, b.id, true])).ok).toBe(true);
    expect(await rpc(admin.id, "admin_add_booking", [id, noPlan.id, false])).toMatchObject({ ok: false, error: "no_active_membership" });
    expect(await session(id)).toMatchObject({ booked_count: 2, capacity: 1 });
    await sql(`delete from class_sessions where id = $1`, [id]);
  });

  it("deleting a slot keeps history but removes it from the timetable", async () => {
    const id = await createSchedule(7, "16:00");
    const res = await rpc(admin.id, "admin_delete_schedule", [id, true]);
    expect(res.ok).toBe(true);
    expect(await sql(`select 1 from class_schedules where id = $1`, [id])).toHaveLength(0);
  });

  it("sets a slot's focus (owner only) and keeps it when the slot is edited", async () => {
    const id = await createSchedule(7, "10:15");
    expect((await rpc(admin.id, "admin_set_schedule_focus", [id, "  Upper body one  "])).ok).toBe(true);
    expect((await sql<{ focus: string }>(`select focus from class_schedules where id = $1`, [id]))[0].focus).toBe("Upper body one");

    const member = await createUser({ plan: PLAN.unlimited });
    const denied = await rpc(member.id, "admin_set_schedule_focus", [id, "Hacked"]);
    expect(denied.ok).toBe(false);
    expect((await sql<{ focus: string }>(`select focus from class_schedules where id = $1`, [id]))[0].focus).toBe("Upper body one");

    expect((await rpc(admin.id, "admin_update_schedule", [id, 7, "10:30", 45, 16, null, null, false])).ok).toBe(true);
    expect((await sql<{ focus: string }>(`select focus from class_schedules where id = $1`, [id]))[0].focus).toBe("Upper body one");

    expect((await rpc(admin.id, "admin_set_schedule_focus", [id, ""])).ok).toBe(true);
    expect((await sql<{ focus: string | null }>(`select focus from class_schedules where id = $1`, [id]))[0].focus).toBeNull();
  });
});
