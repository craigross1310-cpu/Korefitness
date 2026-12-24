import "server-only";
import { getStripe } from "./stripe";
import { GYM_NAME } from "@/lib/brand";
import { createServiceClient } from "@/lib/supabase/admin";
import type { Tables } from "@/lib/database.types";

type Plan = Tables<"membership_plans">;

/** Make sure the plan has a Stripe product + recurring price; create them if not. */
export async function ensurePlanPrice(plan: Plan): Promise<string> {
  if (plan.stripe_price_id) return plan.stripe_price_id;
  const stripe = getStripe();
  const db = createServiceClient();

  let productId = plan.stripe_product_id;
  if (!productId) {
    const product = await stripe.products.create({
      name: `${GYM_NAME} — ${plan.name}`,
      description: plan.description ?? undefined,
      metadata: { plan_id: plan.id, plan_slug: plan.slug },
    });
    productId = product.id;
  }
  const price = await stripe.prices.create({
    product: productId,
    currency: plan.currency,
    unit_amount: plan.price_pence,
    recurring: { interval: plan.billing_interval as "week" | "month" | "year", interval_count: plan.billing_interval_count },
    metadata: { plan_id: plan.id },
  });

  await db.from("membership_plans").update({ stripe_product_id: productId, stripe_price_id: price.id }).eq("id", plan.id);
  await db.from("plan_prices").insert({ plan_id: plan.id, stripe_price_id: price.id, amount_pence: plan.price_pence, currency: plan.currency });
  return price.id;
}

/**
 * Change a plan's price. New sign-ups use the new price immediately. Existing
 * subscribers keep their current price unless `migrateExisting` is set (the
 * owner must confirm this explicitly), in which case they move to the new price
 * from their next billing date — no mid-month charge.
 */
export async function changePlanPrice(plan: Plan, newPence: number, migrateExisting: boolean) {
  const db = createServiceClient();
  let migrated = 0;

  if (!process.env.STRIPE_SECRET_KEY) {
    await db.from("membership_plans").update({ price_pence: newPence, stripe_price_id: null }).eq("id", plan.id);
    if (migrateExisting) {
      const { count } = await db.from("subscriptions").update({ price_pence: newPence }, { count: "exact" })
        .eq("plan_id", plan.id).eq("provider", "manual").in("status", ["active", "trialing"]);
      migrated = count ?? 0;
    }
    return { migrated };
  }

  const stripe = getStripe();
  await db.from("plan_prices").update({ is_current: false }).eq("plan_id", plan.id);
  await db.from("membership_plans").update({ price_pence: newPence, stripe_price_id: null }).eq("id", plan.id);
  const priceId = await ensurePlanPrice({ ...plan, price_pence: newPence, stripe_price_id: null });

  if (migrateExisting) {
    const { data: subs } = await db
      .from("subscriptions")
      .select("id, stripe_subscription_id")
      .eq("plan_id", plan.id)
      .eq("provider", "stripe")
      .in("status", ["active", "trialing", "past_due"]);
    for (const s of subs ?? []) {
      if (!s.stripe_subscription_id) continue;
      const sub = await stripe.subscriptions.retrieve(s.stripe_subscription_id);
      const item = sub.items.data[0];
      if (!item || item.price.id === priceId) continue;
      await stripe.subscriptions.update(sub.id, {
        items: [{ id: item.id, price: priceId }],
        proration_behavior: "none",
        metadata: { ...sub.metadata, plan_id: plan.id },
      });
      migrated++;
    }
    await db.from("subscriptions").update({ price_pence: newPence })
      .eq("plan_id", plan.id).eq("provider", "manual").in("status", ["active", "trialing"]);
  }
  return { migrated };
}
