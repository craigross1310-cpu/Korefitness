import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";
import { addDaysKey, londonDateKey, londonIsoWeekday } from "@/lib/format";

export type Subscription = Tables<"subscriptions">;
export type PlanRow = Tables<"membership_plans">;
export type MembershipInfo = Subscription & { plan: PlanRow };

const LIVE = ["active", "trialing"] as const;
const ATTENTION = ["past_due", "unpaid", "incomplete", "paused"] as const;

/** The member's current (or most relevant) subscription, with its plan. */
export const getMembership = cache(async (userId: string): Promise<MembershipInfo | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("*, plan:membership_plans(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (!data?.length) return null;
  const rank = (s: Subscription) =>
    (LIVE as readonly string[]).includes(s.status) ? 0 : (ATTENTION as readonly string[]).includes(s.status) ? 1 : 2;
  const best = [...data].sort((a, b) => rank(a) - rank(b))[0];
  return best as unknown as MembershipInfo;
});

export type AccessState = "ok" | "not_included" | "no_membership" | "payment_issue" | "suspended";

export function membershipAccess(
  profileStatus: string,
  membership: MembershipInfo | null,
): { canBook: boolean; state: AccessState; days: number[] | "all" } {
  if (profileStatus === "suspended") return { canBook: false, state: "suspended", days: [] };
  if (!membership) return { canBook: false, state: "no_membership", days: [] };
  if ((ATTENTION as readonly string[]).includes(membership.status)) return { canBook: false, state: "payment_issue", days: [] };
  if (!(LIVE as readonly string[]).includes(membership.status)) return { canBook: false, state: "no_membership", days: [] };
  return {
    canBook: true,
    state: "ok",
    days: membership.plan.access_all_classes ? "all" : membership.plan.allowed_weekdays,
  };
}

export type TimetableSession = {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  dateKey: string;
  weekday: number;
  capacity: number;
  booked: number;
  waitlist: number;
  status: "scheduled" | "cancelled";
  isOneOff: boolean;
  notes: string | null;
  cancellationReason: string | null;
  myBookingId: string | null;
  myWaitlistPosition: number | null;
  included: boolean;
  bookable: boolean; // within the booking window and not started
};

/** Sessions between two London dates (inclusive), annotated for the member. */
export async function getTimetable(opts: {
  userId: string | null;
  fromKey: string;
  toKey: string;
  access: ReturnType<typeof membershipAccess> | null;
  bookingWindowDays: number;
}): Promise<TimetableSession[]> {
  const supabase = await createClient();
  await supabase.rpc("ensure_upcoming_sessions");

  const { data: sessions } = await supabase
    .from("class_sessions")
    .select("*, classes(name)")
    .gte("session_date", opts.fromKey)
    .lte("session_date", opts.toKey)
    .order("starts_at");

  let bookings = new Map<string, string>();
  let positions = new Map<string, number>();
  if (opts.userId && sessions?.length) {
    const ids = sessions.map((s) => s.id);
    const [{ data: b }, { data: w }] = await Promise.all([
      supabase.from("bookings").select("id, session_id").eq("user_id", opts.userId).neq("status", "cancelled").in("session_id", ids),
      supabase.rpc("my_waitlist_positions"),
    ]);
    bookings = new Map((b ?? []).map((r) => [r.session_id, r.id]));
    positions = new Map((w ?? []).map((r) => [r.session_id, r.waitlist_position]));
  }

  const now = Date.now();
  const lastBookable = addDaysKey(londonDateKey(), opts.bookingWindowDays);
  return (sessions ?? []).map((s) => {
    const weekday = londonIsoWeekday(s.starts_at);
    const days = opts.access?.days ?? [];
    const included = days === "all" || (Array.isArray(days) && days.includes(weekday));
    return {
      id: s.id,
      name: s.title ?? (s.classes as { name: string } | null)?.name ?? "Class",
      startsAt: s.starts_at,
      endsAt: s.ends_at,
      dateKey: s.session_date,
      weekday,
      capacity: s.capacity,
      booked: s.booked_count,
      waitlist: s.waitlist_count,
      status: s.status,
      isOneOff: s.is_one_off,
      notes: s.notes,
      cancellationReason: s.cancellation_reason,
      myBookingId: bookings.get(s.id) ?? null,
      myWaitlistPosition: positions.get(s.id) ?? null,
      included,
      bookable: new Date(s.starts_at).getTime() > now && s.session_date <= lastBookable,
    };
  });
}

export type MyBooking = {
  id: string;
  status: string;
  bookedAt: string;
  cancelledAt: string | null;
  cancelledBy: string | null;
  session: { id: string; name: string; startsAt: string; endsAt: string; status: string; cancellationReason: string | null };
};

export async function getMyBookings(userId: string, which: "upcoming" | "past", limit = 50): Promise<MyBooking[]> {
  const supabase = await createClient();
  const nowIso = new Date().toISOString();
  let q = supabase
    .from("bookings")
    .select("id, status, booked_at, cancelled_at, cancelled_by, session:class_sessions!inner(id, title, starts_at, ends_at, status, cancellation_reason, classes(name))")
    .eq("user_id", userId);
  q = which === "upcoming"
    ? q.gt("session.starts_at", nowIso).eq("status", "confirmed")
    : q.lte("session.starts_at", nowIso);
  const { data } = await q
    .order("booked_at", { ascending: which === "upcoming" })
    .limit(limit);
  const rows = (data ?? []).map((b) => {
    const s = b.session as unknown as {
      id: string; title: string | null; starts_at: string; ends_at: string; status: string;
      cancellation_reason: string | null; classes: { name: string } | null;
    };
    return {
      id: b.id,
      status: b.status,
      bookedAt: b.booked_at,
      cancelledAt: b.cancelled_at,
      cancelledBy: b.cancelled_by,
      session: {
        id: s.id, name: s.title ?? s.classes?.name ?? "Class", startsAt: s.starts_at, endsAt: s.ends_at,
        status: s.status, cancellationReason: s.cancellation_reason,
      },
    };
  });
  // Ordering on an embedded resource is not applied to the parent rows — sort here.
  rows.sort((a, b) => (which === "upcoming" ? 1 : -1) * (a.session.startsAt.localeCompare(b.session.startsAt)));
  return rows;
}

export async function getMyWaitlist(userId: string) {
  const supabase = await createClient();
  const [{ data: entries }, { data: positions }] = await Promise.all([
    supabase
      .from("waitlist_entries")
      .select("id, session:class_sessions!inner(id, title, starts_at, ends_at, status, classes(name))")
      .eq("user_id", userId)
      .eq("status", "waiting")
      .gt("session.starts_at", new Date().toISOString()),
    supabase.rpc("my_waitlist_positions"),
  ]);
  const pos = new Map((positions ?? []).map((p) => [p.entry_id, p.waitlist_position]));
  return (entries ?? [])
    .map((e) => {
      const s = e.session as unknown as { id: string; title: string | null; starts_at: string; ends_at: string; classes: { name: string } | null };
      return { id: e.id, position: pos.get(e.id) ?? null, session: { id: s.id, name: s.title ?? s.classes?.name ?? "Class", startsAt: s.starts_at, endsAt: s.ends_at } };
    })
    .sort((a, b) => a.session.startsAt.localeCompare(b.session.startsAt));
}

export async function getMyPayments(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("payments")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(24);
  return data ?? [];
}

export async function getMyNotifications(userId: string, limit = 5) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select("id, type, payload, created_at, read_at")
    .eq("user_id", userId)
    .eq("channel", "email")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

/** Start (Monday) of the London week containing a date key. */
export function weekStartKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const js = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const iso = js === 0 ? 7 : js;
  return addDaysKey(key, 1 - iso);
}
