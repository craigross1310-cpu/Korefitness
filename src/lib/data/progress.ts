import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";
import { addDaysKey, londonDateKey, weekStartOfKey } from "@/lib/format";

export type Goal = Tables<"member_goals">;
export type CheckIn = Tables<"check_ins"> & { goal_progress: { goal_id: string; value: number }[] };

/** Goals (active first), recent check-ins and attendance momentum for one member. */
export async function getProgress(userId: string) {
  const supabase = await createClient();
  const since = new Date(Date.now() - 26 * 7 * 86400e3).toISOString();
  const [{ data: goals }, { data: checkIns }, { data: visits }] = await Promise.all([
    supabase.from("member_goals").select("*").eq("user_id", userId).neq("status", "archived").order("status").order("created_at"),
    supabase.from("check_ins").select("*, goal_progress(goal_id, value)").eq("user_id", userId).order("week_start", { ascending: false }).limit(12),
    supabase.from("bookings").select("status, class_sessions!inner(starts_at)").eq("user_id", userId)
      .in("status", ["attended", "confirmed"]).gte("class_sessions.starts_at", since).lt("class_sessions.starts_at", new Date().toISOString()),
  ]);

  const visitDays = (visits ?? []).map((v) => londonDateKey((v.class_sessions as unknown as { starts_at: string }).starts_at));
  const thisWeek = weekStartOfKey(londonDateKey());
  const weeks = new Set(visitDays.map(weekStartOfKey));
  // Streak: consecutive weeks with at least one class, counting back from this
  // week (or last week if nothing yet this week).
  let streak = 0;
  let cursor = weeks.has(thisWeek) ? thisWeek : addDaysKey(thisWeek, -7);
  while (weeks.has(cursor)) { streak++; cursor = addDaysKey(cursor, -7); }
  const monthStart = londonDateKey().slice(0, 8) + "01";

  return {
    goals: (goals ?? []) as Goal[],
    checkIns: (checkIns ?? []) as unknown as CheckIn[],
    thisWeekStart: thisWeek,
    thisWeekCheckIn: ((checkIns ?? []) as unknown as CheckIn[]).find((c) => c.week_start === thisWeek) ?? null,
    classesThisMonth: visitDays.filter((d) => d >= monthStart).length,
    classesThisWeek: visitDays.filter((d) => d >= thisWeek).length,
    streakWeeks: streak,
  };
}

/** 0–100 progress from start to target (handles "lower is better"). */
export function goalPercent(g: Pick<Goal, "start_value" | "current_value" | "target_value" | "lower_is_better" | "status">) {
  if (g.status === "achieved") return 100;
  const start = g.start_value, cur = g.current_value ?? g.start_value, target = g.target_value;
  if (start === null || cur === null || target === null || start === target) return null;
  const pct = ((cur - start) / (target - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}
