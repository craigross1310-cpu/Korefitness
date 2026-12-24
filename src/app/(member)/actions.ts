"use server";

import { after } from "next/server";
import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { friendlyError } from "@/lib/errors";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { dispatchNotifications } from "@/lib/notifications/dispatch";
import { env, isStripeConfigured } from "@/lib/env";
import { getMembership } from "@/lib/data/member";
import { getGymSettings } from "@/lib/data/public";
import { formatDate } from "@/lib/format";
import { getFeatures } from "@/lib/tier";

function afterChange() {
  revalidatePath("/", "layout");
  after(() => dispatchNotifications().catch((e) => console.error("dispatch failed", e)));
}

// ---------------------------------------------------------------------------
// Booking
// ---------------------------------------------------------------------------
export async function bookClass(sessionId: string): Promise<ActionState> {
  await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.rpc("book_session", { p_session_id: sessionId });
  if (error) return fail(friendlyError(error));
  afterChange();
  return ok("You're booked in. A confirmation is on its way.");
}

export async function cancelBooking(bookingId: string): Promise<ActionState> {
  await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_booking", { p_booking_id: bookingId });
  if (error) return fail(friendlyError(error));
  afterChange();
  return ok("Booking cancelled. Your space has been released.");
}

export async function joinWaitlist(sessionId: string): Promise<ActionState> {
  await requireProfile();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_waitlist", { p_session_id: sessionId });
  if (error) return fail(friendlyError(error));
  afterChange();
  const position = (data as { position?: number } | null)?.position;
  return ok(`You're on the waiting list${position ? ` (number ${position})` : ""}. We'll book you in if a space opens.`);
}

export async function leaveWaitlist(sessionId: string): Promise<ActionState> {
  await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.rpc("leave_waitlist", { p_session_id: sessionId });
  if (error) return fail(friendlyError(error));
  revalidatePath("/", "layout");
  return ok("You've left the waiting list.");
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------
const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().max(40).optional(),
  emergency_contact_name: z.string().trim().max(120).optional(),
  emergency_contact_phone: z.string().trim().max(40).optional(),
});

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  const profile = await requireProfile();
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fe = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return fail("Please check the highlighted fields.", fe);
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      phone: parsed.data.phone || null,
      emergency_contact_name: parsed.data.emergency_contact_name || null,
      emergency_contact_phone: parsed.data.emergency_contact_phone || null,
      notify_email: form.get("notify_email") === "on",
    })
    .eq("id", profile.id);
  if (error) return fail(friendlyError(error));
  revalidatePath("/", "layout");
  return ok("Your details have been saved.");
}

export async function updateEmail(_: ActionState, form: FormData): Promise<ActionState> {
  await requireProfile();
  const email = z.string().trim().toLowerCase().email().safeParse(form.get("email"));
  if (!email.success) return fail("Please enter a valid email address.", { email: "Invalid email" });
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser(
    { email: email.data },
    { emailRedirectTo: `${env.siteUrl}/auth/confirm?next=/profile` },
  );
  if (error) return fail(error.message);
  return ok("Check both inboxes — we've sent a link to confirm the change.");
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  await requireProfile();
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return fail("Use at least 8 characters.", { password: "Too short" });
  if (password !== String(form.get("confirm") ?? "")) return fail("Passwords don't match.", { confirm: "Doesn't match" });
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return fail(error.message);
  return ok("Password updated.");
}

// ---------------------------------------------------------------------------
// Membership & billing
// ---------------------------------------------------------------------------
export async function startCheckout(form: FormData) {
  const profile = await requireProfile("/membership");
  const slug = String(form.get("plan") ?? "");
  const supabase = await createClient();
  const { data: plan } = await supabase.from("membership_plans").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (!plan) redirect("/membership?error=plan_unavailable");

  const current = await getMembership(profile.id);
  if (current && ["active", "trialing", "past_due", "unpaid"].includes(current.status)) {
    redirect("/membership?error=already_member");
  }
  if (!isStripeConfigured()) redirect("/membership?error=payments_unavailable");

  const { ensureCustomer } = await import("@/lib/billing/customers");
  const { ensurePlanPrice } = await import("@/lib/billing/plans");
  const { getStripe } = await import("@/lib/billing/stripe");

  const [customer, price] = await Promise.all([ensureCustomer(profile), ensurePlanPrice(plan)]);
  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: profile.id,
    line_items: [{ price, quantity: 1 }],
    allow_promotion_codes: true,
    subscription_data: { metadata: { user_id: profile.id, plan_id: plan.id } },
    metadata: { user_id: profile.id, plan_id: plan.id },
    success_url: `${env.siteUrl}/membership/welcome?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.siteUrl}/membership?checkout=cancelled`,
  });
  redirect(session.url!);
}

export async function openBillingPortal() {
  const profile = await requireProfile("/membership");
  if (!isStripeConfigured() || !profile.stripe_customer_id) redirect("/membership?error=no_billing_account");
  const { getStripe } = await import("@/lib/billing/stripe");
  const portal = await getStripe().billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${env.siteUrl}/membership`,
  });
  redirect(portal.url);
}

async function currentStripeSubscription() {
  const profile = await requireProfile("/membership");
  const membership = await getMembership(profile.id);
  if (!membership?.stripe_subscription_id || membership.provider !== "stripe") return { profile, membership, sub: null };
  const { getStripe } = await import("@/lib/billing/stripe");
  const sub = await getStripe().subscriptions.retrieve(membership.stripe_subscription_id);
  return { profile, membership, sub };
}

async function syncNow(subId: string) {
  const { getStripe } = await import("@/lib/billing/stripe");
  const { syncSubscription } = await import("@/lib/billing/sync");
  const { createServiceClient } = await import("@/lib/supabase/admin");
  const fresh = await getStripe().subscriptions.retrieve(subId);
  await syncSubscription(createServiceClient(), fresh);
}

/** Upgrade or downgrade. Upgrades are prorated now; downgrades too (credit on next invoice). */
export async function changePlan(_: ActionState, form: FormData): Promise<ActionState> {
  const slug = String(form.get("plan") ?? "");
  try {
    const { sub, membership } = await currentStripeSubscription();
    if (!membership || !sub) return fail("Plan changes for your account are handled by the KORE team — please get in touch.");
    const supabase = await createClient();
    const { data: plan } = await supabase.from("membership_plans").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
    if (!plan) return fail("That membership isn't available.");
    if (plan.id === membership.plan_id) return fail("You're already on this membership.");
    const { ensurePlanPrice } = await import("@/lib/billing/plans");
    const { getStripe } = await import("@/lib/billing/stripe");
    const price = await ensurePlanPrice(plan);
    await getStripe().subscriptions.update(sub.id, {
      items: [{ id: sub.items.data[0].id, price }],
      proration_behavior: "create_prorations",
      cancel_at_period_end: false,
      metadata: { ...sub.metadata, plan_id: plan.id },
    });
    await syncNow(sub.id);
    afterChange();
    return ok(`You're now on ${plan.name}. Any difference is adjusted on your next bill.`);
  } catch (e) {
    unstable_rethrow(e);
    console.error(e);
    return fail("We couldn't change your membership just now. Please try again.");
  }
}

export async function cancelMembership(_: ActionState, _form: FormData): Promise<ActionState> {
  try {
    const { sub } = await currentStripeSubscription();
    if (!sub) return fail("Please contact the gym to cancel this membership.");
    const { getStripe } = await import("@/lib/billing/stripe");
    const { noticeEndDate } = await import("@/lib/billing/notice");
    const settings = await getGymSettings();
    const item = sub.items.data[0];
    const periodEnd = item?.current_period_end ? new Date(item.current_period_end * 1000) : null;
    const recurring = item?.price?.recurring;
    const endsOn = noticeEndDate(periodEnd, settings?.cancellation_notice_days ?? 0, { unit: recurring?.interval ?? "month", count: recurring?.interval_count ?? 1 });
    if (!endsOn || !periodEnd || endsOn.getTime() === periodEnd.getTime()) {
      await getStripe().subscriptions.update(sub.id, { cancel_at_period_end: true });
    } else {
      // Notice period: keep billing until the first renewal date far enough away.
      await getStripe().subscriptions.update(sub.id, { cancel_at: Math.floor(endsOn.getTime() / 1000), proration_behavior: "none" });
    }
    await syncNow(sub.id);
    afterChange();
    return ok(endsOn ? `Your membership will end on ${formatDate(endsOn)}.` : "Your membership will end at the end of this billing period.");
  } catch (e) {
    unstable_rethrow(e);
    console.error(e);
    return fail("We couldn't cancel just now. Please try again.");
  }
}

export async function resumeMembership(_: ActionState, _form: FormData): Promise<ActionState> {
  try {
    const { sub } = await currentStripeSubscription();
    if (!sub) return fail("Please contact the gym about this membership.");
    const { getStripe } = await import("@/lib/billing/stripe");
    await getStripe().subscriptions.update(sub.id, sub.cancel_at && !sub.cancel_at_period_end ? { cancel_at: "" } : { cancel_at_period_end: false });
    await syncNow(sub.id);
    afterChange();
    return ok("Welcome back — your membership will continue as normal.");
  } catch (e) {
    unstable_rethrow(e);
    console.error(e);
    return fail("We couldn't resume just now. Please try again.");
  }
}

export async function markNotificationsRead() {
  const profile = await requireProfile();
  const supabase = await createClient();
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", profile.id).is("read_at", null);
  revalidatePath("/dashboard");
}

// ---------------------------------------------------------------------------
// Goals & weekly check-ins (Pro and Premium packages)
// ---------------------------------------------------------------------------
const num = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim().replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
};

const goalSchema = z.object({
  title: z.string().trim().min(2, "Give your goal a short name").max(120),
  category: z.enum(["strength", "fitness", "habit", "mobility", "body", "other"]),
  unit: z.string().trim().max(20),
  target_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")),
});

export async function saveGoal(_: ActionState, form: FormData): Promise<ActionState> {
  await requireProfile();
  if (!getFeatures().goals) return fail("Goals aren't part of this package.");
  const parsed = goalSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("Please check the highlighted fields.", { title: parsed.error.issues[0]?.message ?? "Invalid" });
  const start = num(form.get("start_value"));
  const target = num(form.get("target_value"));
  if (Number.isNaN(start) || Number.isNaN(target)) return fail("Numbers only for start and target.");
  if ((start === null) !== (target === null)) return fail("Add both a starting point and a target, or leave both blank.");
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_goal", {
    p_goal_id: (String(form.get("goal_id") ?? "") || null) as string,
    p_title: parsed.data.title,
    p_category: parsed.data.category,
    p_unit: parsed.data.unit,
    p_start_value: start as number,
    p_target_value: target as number,
    p_lower_is_better: start !== null && target !== null && target < start,
    p_target_date: (parsed.data.target_date || null) as string,
  });
  if (error) return fail(friendlyError(error));
  revalidatePath("/progress");
  revalidatePath("/dashboard");
  return ok(form.get("goal_id") ? "Goal updated." : "Goal added. Log progress in your weekly check-in.");
}

export async function setGoalStatus(goalId: string, status: "active" | "achieved" | "archived"): Promise<ActionState> {
  await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_goal_status", { p_goal_id: goalId, p_status: status });
  if (error) return fail(friendlyError(error));
  revalidatePath("/progress");
  revalidatePath("/dashboard");
  return ok(status === "achieved" ? "Goal achieved — brilliant work." : status === "archived" ? "Goal removed." : "Goal is active again.");
}

export async function submitCheckIn(_: ActionState, form: FormData): Promise<ActionState> {
  await requireProfile();
  if (!getFeatures().goals) return fail("Check-ins aren't part of this package.");
  const whole = (k: string, min: number, max: number) => {
    const n = num(form.get(k));
    return n !== null && Number.isInteger(n) && n >= min && n <= max ? n : null;
  };
  const steps = whole("steps", 0, 100000);
  const proteinDays = whole("protein_days", 0, 7);
  const sessions = whole("sessions", 0, 30);
  const water = num(form.get("water_litres"));
  if (steps === null) return fail("Enter your average daily steps (a whole number).", { steps: "Required" });
  if (proteinDays === null) return fail("Choose how many days you hit your protein target.", { protein_days: "Required" });
  if (water === null || Number.isNaN(water) || water < 0 || water > 10) return fail("Enter your average water per day in litres (0–10).", { water_litres: "Required" });
  if (sessions === null) return fail("Enter how many sessions you completed this week.", { sessions: "Required" });
  const weight = num(form.get("body_weight"));
  if (Number.isNaN(weight) || (weight !== null && (weight < 30 || weight > 300))) return fail("Enter your weight in kg, or leave it blank.");
  const progress: { goal_id: string; value: number }[] = [];
  for (const [k, v] of form.entries()) {
    if (!k.startsWith("goal_")) continue;
    const n = num(v);
    if (Number.isNaN(n)) return fail("Goal progress needs to be a number.");
    if (n !== null) progress.push({ goal_id: k.slice(5), value: n });
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_check_in", {
    p_steps: steps,
    p_protein_days: proteinDays,
    p_water_litres: water,
    p_sessions: sessions,
    p_body_weight: weight as number,
    p_wins: String(form.get("wins") ?? ""),
    p_struggles: String(form.get("struggles") ?? ""),
    p_progress: progress,
  });
  if (error) return fail(friendlyError(error));
  afterChange();
  return ok("Check-in sent. Your coach will reply this week.");
}
