"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { friendlyError } from "@/lib/errors";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { dispatchNotifications } from "@/lib/notifications/dispatch";
import { env, isStripeConfigured } from "@/lib/env";
import { londonToUtcIso, formatDayLong, formatTime, londonDateKey } from "@/lib/format";
import { GYM_NAME } from "@/lib/brand";

function done(paths: string[] = ["/admin"]) {
  revalidatePath("/", "layout");
  for (const p of paths) revalidatePath(p);
  after(() => dispatchNotifications().catch((e) => console.error("dispatch failed", e)));
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => Number(f.get(k));
const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";

// =============================================================================
// Impact previews — who is affected before the owner confirms a change
// =============================================================================
export type AffectedSession = {
  id: string;
  startsAt: string;
  label: string;
  members: { name: string; email: string; waiting: boolean }[];
};

async function affectedForSessions(sessionIds: string[]): Promise<AffectedSession[]> {
  if (!sessionIds.length) return [];
  const supabase = await createClient();
  const [{ data: sessions }, { data: bookings }, { data: waits }] = await Promise.all([
    supabase.from("class_sessions").select("id, starts_at").in("id", sessionIds).order("starts_at"),
    supabase.from("bookings").select("session_id, profiles(full_name, email)").in("session_id", sessionIds).eq("status", "confirmed"),
    supabase.from("waitlist_entries").select("session_id, profiles(full_name, email)").in("session_id", sessionIds).eq("status", "waiting"),
  ]);
  return (sessions ?? [])
    .map((s) => {
      const people = [
        ...(bookings ?? []).filter((b) => b.session_id === s.id).map((b) => ({ ...(b.profiles as { full_name: string; email: string }), waiting: false })),
        ...(waits ?? []).filter((w) => w.session_id === s.id).map((w) => ({ ...(w.profiles as { full_name: string; email: string }), waiting: true })),
      ];
      return {
        id: s.id,
        startsAt: s.starts_at,
        label: `${formatDayLong(s.starts_at)} · ${formatTime(s.starts_at)}`,
        members: people.map((p) => ({ name: p.full_name || p.email, email: p.email, waiting: p.waiting })),
      };
    })
    .filter((s) => s.members.length > 0);
}

/** Upcoming sessions of a weekly slot (from a date) that have people in them. */
export async function previewScheduleImpact(scheduleId: string, fromDate?: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("class_sessions")
    .select("id")
    .eq("schedule_id", scheduleId)
    .eq("status", "scheduled")
    .gte("session_date", fromDate || londonDateKey())
    .gt("starts_at", new Date().toISOString());
  return affectedForSessions((data ?? []).map((d) => d.id));
}

export async function previewSessionImpact(sessionId: string) {
  await requireAdmin();
  return affectedForSessions([sessionId]);
}

// =============================================================================
// Schedule (weekly slots)
// =============================================================================
const slotSchema = z.object({
  class_id: z.string().uuid(),
  weekday: z.coerce.number().int().min(1).max(7),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a start time"),
  duration: z.coerce.number().int().min(5, "At least 5 minutes").max(600),
  capacity: z.coerce.number().int().min(1, "At least 1 space").max(500),
  effective_from: z.string().optional(),
  effective_until: z.string().optional(),
  focus: z.string().trim().max(60, "Keep it under 60 characters").optional(),
});

function parseSlot(form: FormData): { error: ActionState; data?: undefined } | { error?: undefined; data: z.infer<typeof slotSchema> } {
  const parsed = slotSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { error: fail("Please check the highlighted fields.", Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]))) };
  }
  const d = parsed.data;
  if (d.effective_until && d.effective_from && d.effective_until < d.effective_from) {
    return { error: fail("The end date must be after the start date.", { effective_until: "Must be after start" }) };
  }
  return { data: d };
}

export async function createSchedule(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsedSlot = parseSlot(form);
  if (parsedSlot.error !== undefined || !parsedSlot.data) return parsedSlot.error ?? fail("Invalid input");
  const data = parsedSlot.data;
  const supabase = await createClient();
  const res = await supabase.rpc("admin_create_schedule", {
    p_class_id: data.class_id,
    p_weekday: data.weekday,
    p_start_time: data.start_time,
    p_duration_minutes: data.duration,
    p_capacity: data.capacity,
    p_effective_from: data.effective_from || undefined,
    p_effective_until: data.effective_until || undefined,
  });
  if (res.error) return fail(friendlyError(res.error));
  const created = res.data as { id?: string } | null;
  if (created?.id && data.focus) {
    const f = await supabase.rpc("admin_set_schedule_focus", { p_schedule_id: created.id, p_focus: data.focus });
    if (f.error) return fail(friendlyError(f.error));
  }
  done(["/admin/schedule"]);
  return ok("Class added to the timetable. Members can book it straight away.");
}

export async function updateSchedule(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(form, "schedule_id");
  const parsedSlot = parseSlot(form);
  if (parsedSlot.error !== undefined || !parsedSlot.data) return parsedSlot.error ?? fail("Invalid input");
  const data = parsedSlot.data;
  const supabase = await createClient();
  const res = await supabase.rpc("admin_update_schedule", {
    p_schedule_id: id,
    p_weekday: data.weekday,
    p_start_time: data.start_time,
    p_duration_minutes: data.duration,
    p_capacity: data.capacity,
    p_effective_from: data.effective_from || undefined,
    p_effective_until: data.effective_until || undefined,
    p_notify: bool(form, "notify"),
  });
  if (res.error) return fail(friendlyError(res.error));
  const r = res.data as { schedule_id?: string; moved?: number; cancelled?: number; removed?: number };
  const f = await supabase.rpc("admin_set_schedule_focus", { p_schedule_id: r.schedule_id ?? id, p_focus: data.focus ?? "" });
  if (f.error) return fail(friendlyError(f.error));
  const parts = [
    r.moved ? `${r.moved} upcoming session${r.moved === 1 ? "" : "s"} updated` : null,
    r.cancelled ? `${r.cancelled} booked session${r.cancelled === 1 ? "" : "s"} cancelled` : null,
  ].filter(Boolean);
  done(["/admin/schedule"]);
  return ok(`Timetable updated${parts.length ? ` — ${parts.join(", ")}` : ""}.${bool(form, "notify") ? " Affected members are being notified." : ""}`);
}

export async function setScheduleActive(scheduleId: string, active: boolean, notify: boolean): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_schedule_active", { p_schedule_id: scheduleId, p_active: active, p_notify: notify });
  if (error) return fail(friendlyError(error));
  done(["/admin/schedule"]);
  return ok(active ? "Class resumed. Upcoming sessions are back on the timetable." : "Class paused. It's been removed from the timetable until you resume it.");
}

export async function deleteSchedule(scheduleId: string, notify: boolean): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_delete_schedule", { p_schedule_id: scheduleId, p_notify: notify });
  if (error) return fail(friendlyError(error));
  done(["/admin/schedule"]);
  return ok("Class removed from the weekly timetable. Past attendance is kept.");
}

// =============================================================================
// Individual sessions
// =============================================================================
export async function createOneOffSession(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const date = str(form, "date");
  const time = str(form, "start_time");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return fail("Choose a date and start time.");
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_create_session", {
    p_class_id: str(form, "class_id"),
    p_starts_at: londonToUtcIso(date, time),
    p_duration_minutes: num(form, "duration") || 45,
    p_capacity: num(form, "capacity") || 16,
    p_title: str(form, "title") || undefined,
    p_notes: str(form, "notes") || undefined,
  });
  if (error) return fail(friendlyError(error));
  done(["/admin/schedule"]);
  return ok("One-off class created and open for booking.");
}

export async function updateSession(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const date = str(form, "date");
  const time = str(form, "start_time");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return fail("Choose a date and start time.");
  const capacity = num(form, "capacity");
  if (!(capacity >= 1)) return fail("Capacity must be at least 1.", { capacity: "At least 1" });
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_session", {
    p_session_id: str(form, "session_id"),
    p_starts_at: londonToUtcIso(date, time),
    p_duration_minutes: num(form, "duration") || 45,
    p_capacity: capacity,
    p_title: str(form, "title") || undefined,
    p_notes: str(form, "notes") || undefined,
    p_notify: bool(form, "notify"),
  });
  if (error) return fail(friendlyError(error));
  done(["/admin/schedule", "/admin/bookings"]);
  return ok("Session updated.");
}

export async function cancelSession(sessionId: string, reason: string, notify: boolean): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_cancel_session", { p_session_id: sessionId, p_reason: reason || undefined, p_notify: notify });
  if (error) return fail(friendlyError(error));
  done(["/admin/schedule", "/admin/bookings"]);
  return ok(notify ? "Class cancelled. Booked members are being emailed." : "Class cancelled.");
}

export async function reinstateSession(sessionId: string): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_reinstate_session", { p_session_id: sessionId });
  if (error) return fail(friendlyError(error));
  done(["/admin/schedule", "/admin/bookings"]);
  return ok("Class reinstated and open for booking again.");
}

export async function saveClassType(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(form, "name");
  if (name.length < 2) return fail("Give the class a name.", { name: "Required" });
  const dropIn = str(form, "drop_in_price");
  const pounds = dropIn === "" ? null : Number(dropIn);
  if (pounds !== null && !(pounds >= 0 && pounds <= 500)) return fail("Enter a drop-in price in pounds, or leave it blank.", { drop_in_price: "Invalid price" });
  const row = {
    name,
    description: str(form, "description") || null,
    default_duration_minutes: num(form, "default_duration_minutes") || 60,
    drop_in_price_pence: pounds === null ? null : Math.round(pounds * 100),
  };
  const supabase = await createClient();
  const id = str(form, "id");
  const { error } = id ? await supabase.from("classes").update(row).eq("id", id) : await supabase.from("classes").insert(row);
  if (error) return fail(friendlyError(error));
  done(["/admin/schedule", "/timetable", "/memberships", "/"]);
  return ok(id ? "Class type updated." : "Class type added.");
}

// =============================================================================
// Bookings
// =============================================================================
export async function adminAddBooking(sessionId: string, userId: string, override: boolean): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_add_booking", { p_session_id: sessionId, p_user_id: userId, p_override: override });
  if (error) return fail(friendlyError(error));
  done([`/admin/bookings/${sessionId}`]);
  return ok("Member booked in and sent a confirmation.");
}

export async function adminRemoveBooking(bookingId: string, notify: boolean, reason?: string): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_remove_booking", { p_booking_id: bookingId, p_reason: reason || undefined, p_notify: notify });
  if (error) return fail(friendlyError(error));
  done(["/admin/bookings"]);
  return ok("Booking removed. The space has been released.");
}

export async function setAttendance(bookingId: string, status: "confirmed" | "attended" | "no_show"): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_attendance", { p_booking_id: bookingId, p_status: status });
  if (error) return fail(friendlyError(error));
  revalidatePath("/admin/bookings", "layout");
  return ok();
}

export async function removeWaitlistEntry(entryId: string): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_remove_waitlist_entry", { p_entry_id: entryId });
  if (error) return fail(friendlyError(error));
  revalidatePath("/admin/bookings", "layout");
  return ok("Removed from the waiting list.");
}

export async function promoteWaitlistEntry(entryId: string, override: boolean): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_promote_waitlist_entry", { p_entry_id: entryId, p_override: override });
  if (error) return fail(friendlyError(error));
  done(["/admin/bookings"]);
  return ok("Moved from the waiting list into the class.");
}

export async function searchMembers(query: string) {
  await requireAdmin();
  const supabase = await createClient();
  const q = query.trim().replace(/[%,()]/g, "");
  let req = supabase.from("profiles").select("id, full_name, email").order("full_name").limit(8);
  if (q) req = req.or(`full_name.ilike.%${q}%,email.ilike.%${q}%`);
  const { data } = await req;
  return data ?? [];
}

// =============================================================================
// Members
// =============================================================================
const newMemberSchema = z.object({
  full_name: z.string().trim().min(2, "Enter the member's name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z.string().trim().optional(),
  plan_id: z.string().optional(),
});

export async function createMember(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = newMemberSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("Please check the highlighted fields.", Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
  const d = parsed.data;
  const service = createServiceClient();

  const { data: existing } = await service.from("profiles").select("id").ilike("email", d.email).maybeSingle();
  if (existing) return fail("A member with this email already exists.", { email: "Already registered" });

  const { data: invited, error } = await service.auth.admin.inviteUserByEmail(d.email, {
    data: { full_name: d.full_name, phone: d.phone || null },
    redirectTo: `${env.siteUrl}/auth/confirm?next=/reset-password`,
  });
  if (error || !invited.user) return fail(error?.message ?? "Couldn't create the member.");

  if (d.phone) await service.from("profiles").update({ phone: d.phone }).eq("id", invited.user.id);
  if (d.plan_id) {
    const supabase = await createClient();
    const { error: subErr } = await supabase.rpc("admin_set_manual_membership", { p_user_id: invited.user.id, p_plan_id: d.plan_id });
    if (subErr) return fail(`Member created, but the membership couldn't be set: ${friendlyError(subErr)}`);
  }
  done(["/admin/members"]);
  redirect(`/admin/members/${invited.user.id}?created=1`);
}

export async function updateMember(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_member", {
    p_user_id: str(form, "user_id"),
    p_full_name: str(form, "full_name"),
    p_phone: str(form, "phone"),
    p_status: (str(form, "status") === "suspended" ? "suspended" : "active"),
    p_admin_notes: str(form, "admin_notes"),
    p_emergency_contact_name: str(form, "emergency_contact_name"),
    p_emergency_contact_phone: str(form, "emergency_contact_phone"),
  });
  if (error) return fail(friendlyError(error));
  done([`/admin/members/${str(form, "user_id")}`, "/admin/members"]);
  return ok("Member details saved.");
}

export async function setMemberStatus(userId: string, status: "active" | "suspended"): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("*").eq("id", userId).single();
  if (!p) return fail("Member not found.");
  const { error } = await supabase.rpc("admin_update_member", {
    p_user_id: userId, p_full_name: p.full_name, p_phone: p.phone ?? "", p_status: status,
    p_admin_notes: p.admin_notes ?? "", p_emergency_contact_name: p.emergency_contact_name ?? "", p_emergency_contact_phone: p.emergency_contact_phone ?? "",
  });
  if (error) return fail(friendlyError(error));
  done([`/admin/members/${userId}`, "/admin/members"]);
  return ok(status === "suspended" ? "Account suspended — they can't book until reactivated." : "Account reactivated.");
}

async function liveStripeSub(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .eq("provider", "stripe")
    .in("status", ["active", "trialing", "past_due", "unpaid", "incomplete"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

async function resync(stripeSubId: string) {
  const { getStripe } = await import("@/lib/billing/stripe");
  const { syncSubscription } = await import("@/lib/billing/sync");
  await syncSubscription(createServiceClient(), await getStripe().subscriptions.retrieve(stripeSubId));
}

export async function changeMemberPlan(userId: string, planId: string): Promise<ActionState> {
  await requireAdmin();
  try {
    const stripeSub = await liveStripeSub(userId);
    if (stripeSub?.stripe_subscription_id && isStripeConfigured()) {
      const supabase = await createClient();
      const { data: plan } = await supabase.from("membership_plans").select("*").eq("id", planId).single();
      if (!plan) return fail("Plan not found.");
      const { ensurePlanPrice } = await import("@/lib/billing/plans");
      const { getStripe } = await import("@/lib/billing/stripe");
      const stripe = getStripe();
      const sub = await stripe.subscriptions.retrieve(stripeSub.stripe_subscription_id);
      await stripe.subscriptions.update(sub.id, {
        items: [{ id: sub.items.data[0].id, price: await ensurePlanPrice(plan) }],
        proration_behavior: "create_prorations",
        metadata: { ...sub.metadata, plan_id: plan.id },
      });
      await resync(sub.id);
    } else {
      const supabase = await createClient();
      const { error } = await supabase.rpc("admin_set_manual_membership", { p_user_id: userId, p_plan_id: planId });
      if (error) return fail(friendlyError(error));
    }
    done([`/admin/members/${userId}`, "/admin/members"]);
    return ok("Membership changed. The member has been notified.");
  } catch (e) {
    unstable_rethrow(e);
    console.error(e);
    return fail("Couldn't change the membership. Please try again.");
  }
}

export async function cancelMemberMembership(userId: string, immediately: boolean): Promise<ActionState> {
  await requireAdmin();
  try {
    const stripeSub = await liveStripeSub(userId);
    if (stripeSub?.stripe_subscription_id && isStripeConfigured()) {
      const { getStripe } = await import("@/lib/billing/stripe");
      const stripe = getStripe();
      if (immediately) await stripe.subscriptions.cancel(stripeSub.stripe_subscription_id);
      else await stripe.subscriptions.update(stripeSub.stripe_subscription_id, { cancel_at_period_end: true });
      await resync(stripeSub.stripe_subscription_id);
    } else {
      const supabase = await createClient();
      const { error } = await supabase.rpc("admin_end_manual_membership", { p_user_id: userId });
      if (error) return fail(friendlyError(error));
    }
    done([`/admin/members/${userId}`, "/admin/members"]);
    return ok(immediately || !stripeSub ? "Membership cancelled." : "Membership will end at the end of the current billing period.");
  } catch (e) {
    unstable_rethrow(e);
    console.error(e);
    return fail("Couldn't cancel the membership. Please try again.");
  }
}

export async function resendInvite(email: string): Promise<ActionState> {
  await requireAdmin();
  const service = createServiceClient();
  const { error } = await service.auth.resetPasswordForEmail(email, { redirectTo: `${env.siteUrl}/auth/confirm?next=/reset-password` });
  if (error) return fail(error.message);
  return ok(`Password set-up link sent to ${email}.`);
}

// =============================================================================
// Membership plans
// =============================================================================
export async function updatePlan(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(form, "plan_id");
  const name = str(form, "name");
  if (name.length < 2) return fail("Give the membership a name.", { name: "Required" });
  const all = bool(form, "access_all_classes");
  const days = form.getAll("weekday").map(Number).filter((n) => n >= 1 && n <= 7);
  if (!all && !days.length) return fail("Choose which days this membership can book, or allow all classes.");
  const classIds = form.getAll("class_id").map(String).filter((v) => /^[0-9a-f-]{36}$/i.test(v));
  const perWeekRaw = str(form, "sessions_per_week");
  const perWeek = perWeekRaw === "" ? null : Number(perWeekRaw);
  if (perWeek !== null && !(Number.isInteger(perWeek) && perWeek >= 1 && perWeek <= 21)) return fail("Sessions per week must be between 1 and 21, or blank for no limit.", { sessions_per_week: "Invalid" });
  const features = str(form, "features").split("\n").map((l) => l.trim()).filter(Boolean);
  const supabase = await createClient();
  const { data: plan, error } = await supabase
    .from("membership_plans")
    .update({
      name,
      tagline: str(form, "tagline") || null,
      description: str(form, "description") || null,
      features,
      access_all_classes: all,
      allowed_weekdays: all ? [1, 2, 3, 4, 5, 6, 7] : days,
      allowed_class_ids: all ? [] : classIds,
      sessions_per_week: perWeek,
      is_featured: bool(form, "is_featured"),
      is_active: bool(form, "is_active"),
      sort_order: num(form, "sort_order") || 0,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) return fail(friendlyError(error));
  if (plan.stripe_product_id && isStripeConfigured()) {
    const { getStripe } = await import("@/lib/billing/stripe");
    await getStripe().products.update(plan.stripe_product_id, { name: `${GYM_NAME} — ${plan.name}`, description: plan.description || undefined }).catch((e) => console.error(e));
  }
  done(["/admin/memberships", "/membership", "/memberships", "/"]);
  return ok("Membership saved. Changes are live for members.");
}

export async function changePrice(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const pounds = Number(str(form, "price"));
  if (!(pounds > 0) || pounds > 10000) return fail("Enter a valid price.", { price: "Invalid price" });
  if (!bool(form, "confirm")) return fail("Tick the confirmation box to change the price.", { confirm: "Required" });
  const pence = Math.round(pounds * 100);
  const supabase = await createClient();
  const { data: plan } = await supabase.from("membership_plans").select("*").eq("id", str(form, "plan_id")).single();
  if (!plan) return fail("Membership not found.");
  if (plan.price_pence === pence) return fail("That's already the current price.");
  try {
    const { changePlanPrice } = await import("@/lib/billing/plans");
    const migrate = bool(form, "migrate_existing");
    const { migrated } = await changePlanPrice(plan, pence, migrate);
    done(["/admin/memberships", "/membership"]);
    return ok(
      migrate
        ? `New price saved. ${migrated} existing subscriber${migrated === 1 ? "" : "s"} will move to it from their next billing date.`
        : "New price saved for new members. Existing members keep their current price.",
    );
  } catch (e) {
    console.error(e);
    return fail("Couldn't update the price with Stripe. Nothing has changed — please try again.");
  }
}

// =============================================================================
// Settings
// =============================================================================
const urlOrEmpty = z.union([z.literal(""), z.string().url("Enter a full link starting with https://")]);
const settingsSchema = z.object({
  gym_name: z.string().trim().min(2),
  tagline: z.string().trim().max(200),
  about: z.string().trim().max(2000),
  contact_email: z.union([z.literal(""), z.string().trim().email("Enter a valid email")]),
  phone: z.string().trim().max(40),
  whatsapp_number: z.string().trim().max(40),
  address_line1: z.string().trim().max(200),
  address_line2: z.string().trim().max(200),
  city: z.string().trim().max(100),
  postcode: z.string().trim().max(20),
  google_maps_url: urlOrEmpty,
  instagram_url: z.string().trim().url("Enter a full link starting with https://"),
  instagram_handle: z.string().trim().min(1).transform((v) => v.replace(/^@/, "")),
  booking_window_days: z.coerce.number().int().min(1).max(90),
  cancellation_cutoff_minutes: z.coerce.number().int().min(0).max(2880),
  waitlist_auto_promote_cutoff_minutes: z.coerce.number().int().min(0).max(2880),
  cancellation_notice_days: z.coerce.number().int().min(0).max(120),
  opening_hours: z.string().trim().max(500),
});

export async function updateSettings(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("Please check the highlighted fields.", Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
  const d = parsed.data;
  const nullify = (v: string) => (v === "" ? null : v);
  const supabase = await createClient();
  const { error } = await supabase
    .from("gym_settings")
    .update({
      ...d,
      tagline: nullify(d.tagline), about: nullify(d.about), contact_email: nullify(d.contact_email), phone: nullify(d.phone),
      whatsapp_number: nullify(d.whatsapp_number), address_line1: nullify(d.address_line1), address_line2: nullify(d.address_line2),
      city: nullify(d.city), postcode: nullify(d.postcode), google_maps_url: nullify(d.google_maps_url),
      opening_hours: nullify(d.opening_hours),
    })
    .eq("id", 1);
  if (error) return fail(friendlyError(error));
  await supabase.rpc("ensure_upcoming_sessions");
  done(["/admin/settings", "/contact", "/", "/about", "/faqs", "/memberships", "/timetable"]);
  return ok("Settings saved. The member app and website are updated.");
}

export async function sendPendingNotifications(): Promise<ActionState> {
  await requireAdmin();
  const r = await dispatchNotifications(200);
  revalidatePath("/admin/settings");
  return ok(`Sent ${r.sent}, skipped ${r.skipped}, failed ${r.failed}.`);
}

// =============================================================================
// Check-ins (Pro and Premium packages)
// =============================================================================
export async function replyToCheckIn(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const reply = str(form, "reply");
  if (reply.length < 2) return fail("Write a reply first.", { reply: "Required" });
  if (reply.length > 2000) return fail("Keep replies under 2,000 characters.", { reply: "Too long" });
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_reply_check_in", { p_check_in_id: str(form, "check_in_id"), p_reply: reply });
  if (error) return fail(friendlyError(error));
  done(["/admin/check-ins", "/progress"]);
  return ok("Reply sent — they'll get it by email.");
}
