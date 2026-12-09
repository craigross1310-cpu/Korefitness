import type { Metadata } from "next";
import { CalendarDays, Check } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { isStripeConfigured } from "@/lib/env";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

export const metadata: Metadata = { title: "Welcome to KORE" };

/** Stripe Checkout success page. Syncs the subscription straight away so the
 *  member can book immediately, even if the webhook hasn't arrived yet. */
export default async function WelcomePage({ searchParams }: PageProps<"/membership/welcome">) {
  const sp = await searchParams;
  const profile = await requireProfile("/membership");
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : null;

  let planName: string | null = null;
  let confirmed = false;
  if (sessionId && isStripeConfigured()) {
    try {
      const { getStripe } = await import("@/lib/billing/stripe");
      const { syncSubscription } = await import("@/lib/billing/sync");
      const { createServiceClient } = await import("@/lib/supabase/admin");
      const stripe = getStripe();
      const checkout = await stripe.checkout.sessions.retrieve(sessionId);
      if (checkout.client_reference_id === profile.id && checkout.subscription) {
        const sub = await stripe.subscriptions.retrieve(String(typeof checkout.subscription === "string" ? checkout.subscription : checkout.subscription.id));
        const db = createServiceClient();
        await syncSubscription(db, sub);
        const { data: plan } = await db.from("membership_plans").select("name").eq("id", sub.metadata.plan_id ?? "").maybeSingle();
        planName = plan?.name ?? null;
        confirmed = ["active", "trialing"].includes(sub.status);
      }
    } catch (e) {
      console.error("welcome sync failed", e);
    }
  }

  return (
    <div className="mx-auto max-w-lg py-8 text-center sm:py-16">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-ink text-white shadow-lift animate-fade-up">
        <Check className="size-7" strokeWidth={2.4} />
      </div>
      <p className="eyebrow mt-8">Payment {confirmed ? "confirmed" : "received"}</p>
      <h1 className="mt-2 font-display text-3xl font-semibold uppercase sm:text-4xl">Welcome to KORE</h1>
      <p className="mt-4 text-[15px] leading-relaxed text-mute">
        {planName ? `Your ${planName} membership is ${confirmed ? "active" : "being set up"}.` : "Your membership is being set up."} A receipt is on its way to {profile.email}.
      </p>
      {!confirmed && (
        <Notice tone="info" className="mt-6 text-left">It can take a few moments for payment to confirm. Booking unlocks automatically — refresh in a minute if you can&apos;t book yet.</Notice>
      )}
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <ButtonLink href="/classes" size="lg"><CalendarDays className="size-4" /> Book your first class</ButtonLink>
        <ButtonLink href="/dashboard" size="lg" variant="secondary">Go to home</ButtonLink>
      </div>
    </div>
  );
}
