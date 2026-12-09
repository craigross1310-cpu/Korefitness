import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { recordInvoice, syncSubscription } from "./sync";

type Db = SupabaseClient<Database>;
type StripeLike = { subscriptions: { retrieve: (id: string) => Promise<Stripe.Subscription> } };

const subIdOfInvoice = (inv: Stripe.Invoice) => {
  const s = inv.parent?.subscription_details?.subscription;
  return typeof s === "string" ? s : s?.id ?? null;
};

/**
 * Applies a verified Stripe event to the database. Idempotent: events are
 * recorded in stripe_events and re-deliveries are ignored. Subscriptions are
 * always re-fetched from Stripe so out-of-order events can't regress state.
 */
export async function handleStripeEvent(event: Stripe.Event, deps: { db: Db; stripe: StripeLike }) {
  const { db, stripe } = deps;

  const { data: seen } = await db.from("stripe_events").select("processed_at").eq("id", event.id).maybeSingle();
  if (seen?.processed_at) return { duplicate: true };
  if (!seen) await db.from("stripe_events").insert({ id: event.id, type: event.type });

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode === "subscription" && session.subscription) {
        const id = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
        await syncSubscription(db, await stripe.subscriptions.retrieve(id));
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
    case "customer.subscription.paused":
    case "customer.subscription.resumed": {
      const sub = event.data.object as Stripe.Subscription;
      await syncSubscription(db, await stripe.subscriptions.retrieve(sub.id));
      break;
    }
    case "invoice.paid":
    case "invoice.payment_succeeded":
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const subId = subIdOfInvoice(invoice);
      if (subId) await syncSubscription(db, await stripe.subscriptions.retrieve(subId));
      await recordInvoice(db, invoice, event.type === "invoice.payment_failed" ? "failed" : "paid");
      break;
    }
    case "invoice.voided": {
      await recordInvoice(db, event.data.object as Stripe.Invoice, "void");
      break;
    }
    case "invoice.upcoming": {
      const invoice = event.data.object as Stripe.Invoice;
      const subId = subIdOfInvoice(invoice);
      if (subId) {
        const { data: sub } = await db
          .from("subscriptions")
          .select("id, user_id, membership_plans(name)")
          .eq("stripe_subscription_id", subId)
          .maybeSingle();
        if (sub) {
          const periodEnd = invoice.next_payment_attempt ?? invoice.period_end;
          await db.rpc("enqueue_notification", {
            p_user: sub.user_id,
            p_type: "subscription_renewal_upcoming",
            p_payload: {
              plan_name: (sub.membership_plans as { name: string } | null)?.name ?? null,
              amount_pence: invoice.amount_due,
              currency: invoice.currency,
              period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
            },
            p_dedupe_key: `renewal_upcoming:${subId}:${periodEnd}`,
          });
        }
      }
      break;
    }
    default:
      break;
  }

  await db.from("stripe_events").update({ processed_at: new Date().toISOString() }).eq("id", event.id);
  return { duplicate: false };
}
