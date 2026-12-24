import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

type Db = SupabaseClient<Database>;
type SubStatus = Database["public"]["Enums"]["subscription_status"];

const toIso = (unix: number | null | undefined) => (unix ? new Date(unix * 1000).toISOString() : null);
const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : v?.id ?? null);

const STATUSES: SubStatus[] = ["incomplete", "incomplete_expired", "trialing", "active", "past_due", "canceled", "unpaid", "paused"];

/** Resolve our user id for a Stripe customer / metadata. */
async function resolveUserId(db: Db, customerId: string | null, metadataUserId?: string | null) {
  if (metadataUserId) {
    const { data } = await db.from("profiles").select("id").eq("id", metadataUserId).maybeSingle();
    if (data) return data.id;
  }
  if (customerId) {
    const { data } = await db.from("profiles").select("id").eq("stripe_customer_id", customerId).maybeSingle();
    if (data) return data.id;
  }
  return null;
}

/** Map a Stripe price to one of our plans (any historical price works). */
async function resolvePlanId(db: Db, priceId: string | null, metadataPlanId?: string | null) {
  if (priceId) {
    const { data: hist } = await db.from("plan_prices").select("plan_id").eq("stripe_price_id", priceId).maybeSingle();
    if (hist) return hist.plan_id;
    const { data: cur } = await db.from("membership_plans").select("id").eq("stripe_price_id", priceId).maybeSingle();
    if (cur) return cur.id;
  }
  if (metadataPlanId) {
    const { data } = await db.from("membership_plans").select("id").eq("id", metadataPlanId).maybeSingle();
    if (data) return data.id;
  }
  return null;
}

/** Upsert our subscription row from the authoritative Stripe object. */
export async function syncSubscription(db: Db, sub: Stripe.Subscription) {
  const customerId = idOf(sub.customer);
  const item = sub.items.data[0];
  const priceId = item?.price?.id ?? null;
  const userId = await resolveUserId(db, customerId, sub.metadata?.user_id);
  const planId = await resolvePlanId(db, priceId, sub.metadata?.plan_id);
  if (!userId || !planId) {
    throw new Error(`Cannot map subscription ${sub.id} (user ${userId}, plan ${planId}, price ${priceId})`);
  }

  if (customerId) {
    await db.from("profiles").update({ stripe_customer_id: customerId }).eq("id", userId).is("stripe_customer_id", null);
  }

  const status = (STATUSES.includes(sub.status as SubStatus) ? sub.status : "incomplete") as SubStatus;
  const row = {
    user_id: userId,
    plan_id: planId,
    status,
    provider: "stripe",
    stripe_subscription_id: sub.id,
    stripe_price_id: priceId,
    price_pence: item?.price?.unit_amount ?? null,
    current_period_start: toIso(item?.current_period_start),
    current_period_end: toIso(item?.current_period_end),
    cancel_at_period_end: Boolean(sub.cancel_at_period_end || sub.cancel_at),
    cancel_at: toIso(sub.cancel_at) ?? (sub.cancel_at_period_end ? toIso(item?.current_period_end) : null),
    canceled_at: toIso(sub.canceled_at),
    ended_at: toIso(sub.ended_at),
    started_at: toIso(sub.start_date) ?? new Date().toISOString(),
  };

  const { data, error } = await db
    .from("subscriptions")
    .upsert(row, { onConflict: "stripe_subscription_id" })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

/** Record an invoice as a payment row (paid / failed / pending). */
export async function recordInvoice(db: Db, invoice: Stripe.Invoice, status: "paid" | "failed" | "pending" | "void") {
  if (!invoice.id) return null;
  const stripeSubId = idOf(invoice.parent?.subscription_details?.subscription ?? null);
  const customerId = idOf(invoice.customer);

  let subscriptionId: string | null = null;
  let userId: string | null = null;
  if (stripeSubId) {
    const { data } = await db.from("subscriptions").select("id, user_id").eq("stripe_subscription_id", stripeSubId).maybeSingle();
    subscriptionId = data?.id ?? null;
    userId = data?.user_id ?? null;
  }
  userId ??= await resolveUserId(db, customerId, invoice.parent?.subscription_details?.metadata?.user_id);

  const line = invoice.lines?.data?.[0];
  const row = {
    stripe_invoice_id: invoice.id,
    user_id: userId,
    subscription_id: subscriptionId,
    amount_pence: status === "paid" ? invoice.amount_paid : invoice.amount_due,
    currency: invoice.currency ?? "gbp",
    status,
    description: line?.description ?? null,
    billing_reason: invoice.billing_reason ?? null,
    hosted_invoice_url: invoice.hosted_invoice_url ?? null,
    invoice_pdf_url: invoice.invoice_pdf ?? null,
    failure_message: status === "failed" ? invoice.last_finalization_error?.message ?? "Your card was declined." : null,
    period_start: toIso(line?.period?.start ?? invoice.period_start),
    period_end: toIso(line?.period?.end ?? invoice.period_end),
    paid_at: status === "paid" ? toIso(invoice.status_transitions?.paid_at) ?? new Date().toISOString() : null,
  };

  const { data, error } = await db.from("payments").upsert(row, { onConflict: "stripe_invoice_id" }).select("id").single();
  if (error) throw error;
  return data.id;
}
