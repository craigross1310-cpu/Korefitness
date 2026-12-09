import { after, NextResponse } from "next/server";
import { getStripe } from "@/lib/billing/stripe";
import { handleStripeEvent } from "@/lib/billing/webhook";
import { createServiceClient } from "@/lib/supabase/admin";
import { dispatchNotifications } from "@/lib/notifications/dispatch";
import { serverEnv } from "@/lib/env";

export async function POST(request: Request) {
  const secret = serverEnv().stripeWebhookSecret;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });

  const body = await request.text();
  const stripe = getStripe();
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    await handleStripeEvent(event, { db: createServiceClient(), stripe });
  } catch (e) {
    console.error(`Stripe webhook ${event.type} (${event.id}) failed`, e);
    // 500 → Stripe retries with backoff; handlers are idempotent.
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }

  after(() => dispatchNotifications().catch((e) => console.error("dispatch failed", e)));
  return NextResponse.json({ received: true });
}
