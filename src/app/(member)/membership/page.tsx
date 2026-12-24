import type { Metadata } from "next";
import { ExternalLink, ReceiptText, ShieldCheck } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { getMembership, getMyPayments, membershipAccess } from "@/lib/data/member";
import { classNameMap, getActivePlans, getClassTypes, getGymSettings } from "@/lib/data/public";
import { noticeEndDate, noticeLabel } from "@/lib/billing/notice";
import { isStripeConfigured } from "@/lib/env";
import { billingAdverb, billingPeriod, describeAccess, formatDate, formatMoney } from "@/lib/format";
import { openBillingPortal, startCheckout } from "../actions";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PlanCard } from "@/components/member/plan-card";
import { MembershipStatusBadge } from "@/components/member/membership-status";
import { ChangePlanButton, CancelMembershipButton, ResumeMembershipButton } from "./membership-actions";

export const metadata: Metadata = { title: "Membership" };

const ERRORS: Record<string, string> = {
  already_member: "You already have a membership. Use “Switch” below to change plan.",
  plan_unavailable: "That membership isn't currently available.",
  payments_unavailable: "Online payments aren't switched on yet. Please contact the gym to join.",
  no_billing_account: "There's no card billing account linked to your membership yet.",
};

export default async function MembershipPage({ searchParams }: PageProps<"/membership">) {
  const sp = await searchParams;
  const profile = await requireProfile("/membership");
  const [membership, plans, payments, settings, types] = await Promise.all([getMembership(profile.id), getActivePlans(), getMyPayments(profile.id), getGymSettings(), getClassTypes()]);
  const classNames = classNameMap(types);
  const noticeDays = settings?.cancellation_notice_days ?? 0;
  const notice = noticeLabel(noticeDays);
  const period = plans[0] ? billingAdverb(plans[0]) : "monthly";
  const access = membershipAccess(profile.status, membership);
  const live = membership && ["active", "trialing", "past_due", "unpaid", "incomplete"].includes(membership.status);
  const isStripe = membership?.provider === "stripe" && Boolean(membership.stripe_subscription_id);
  const chosen = typeof sp.plan === "string" ? sp.plan : undefined;
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  const stripeReady = isStripeConfigured();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Membership"
        title={live ? "Your membership" : "Choose your membership"}
        description={live ? "Manage your plan, billing and payments." : `Rolling memberships, billed ${period}. Secure card payments${notice ? ` · ${notice} to cancel` : ", cancel any time"}.`}
      />

      {error && <Notice tone="warn">{error}</Notice>}
      {sp.checkout === "cancelled" && <Notice tone="info">Checkout was cancelled — you haven&apos;t been charged.</Notice>}

      {live && membership && (
        <Card className="overflow-hidden">
          <div className={isStripe ? "grid gap-0 md:grid-cols-[1.3fr_1fr]" : "grid"}>
            <CardBody className="space-y-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl font-semibold uppercase">{membership.plan.name}</h2>
                <MembershipStatusBadge membership={membership} />
              </div>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
                <div><dt className="text-mute">Price</dt><dd className="tabular mt-0.5 font-semibold">{formatMoney(membership.price_pence ?? membership.plan.price_pence, membership.plan.currency)} / {billingPeriod(membership.plan)}</dd></div>
                <div><dt className="text-mute">Member since</dt><dd className="mt-0.5 font-semibold">{formatDate(membership.started_at)}</dd></div>
                {membership.current_period_end && (
                  <div><dt className="text-mute">{membership.cancel_at_period_end ? "Ends on" : "Next payment"}</dt><dd className="mt-0.5 font-semibold">{formatDate(membership.cancel_at_period_end ? membership.cancel_at ?? membership.current_period_end : membership.current_period_end)}</dd></div>
                )}
                <div className="col-span-2 sm:col-span-3"><dt className="text-mute">Includes</dt><dd className="mt-0.5 font-semibold">{describeAccess(membership.plan, classNames)}{membership.plan.pt_sessions_per_month > 0 && ` + ${membership.plan.pt_sessions_per_month} small group PT sessions / month`}</dd></div>
              </dl>

              {access.state === "payment_issue" && (
                <Notice tone="bad" title="Payment failed — booking paused">
                  Update your card and we&apos;ll retry automatically. Booking unlocks the moment payment succeeds.
                </Notice>
              )}
              {membership.cancel_at_period_end && membership.current_period_end && (
                <Notice tone="warn" title="Your membership is set to end">
                  You can keep booking until {formatDate(membership.cancel_at ?? membership.current_period_end)}. Changed your mind? Resume below.
                </Notice>
              )}
              {!isStripe && (
                <Notice tone="info">This membership is managed directly by the gym. Get in touch for any changes.</Notice>
              )}
            </CardBody>
            {isStripe && <div className="flex flex-col justify-center gap-3 border-t border-line bg-paper/70 p-6 md:border-l md:border-t-0 sm:p-7">
              {isStripe && stripeReady && (
                <form action={openBillingPortal}>
                  <SubmitButton variant={access.state === "payment_issue" ? "primary" : "secondary"} className="w-full" pendingLabel="Opening…">
                    <ExternalLink className="size-4" /> {access.state === "payment_issue" ? "Update payment details" : "Manage billing & invoices"}
                  </SubmitButton>
                </form>
              )}
              {isStripe && stripeReady && (membership.cancel_at_period_end ? <ResumeMembershipButton /> : <CancelMembershipButton endsOn={noticeEndDate(membership.current_period_end, noticeDays, { unit: membership.plan.billing_interval, count: membership.plan.billing_interval_count })?.toISOString() ?? null} notice={notice} />)}
              <p className="flex items-center gap-2 text-[12px] text-mute"><ShieldCheck className="size-4 shrink-0" /> Payments are processed securely by Stripe. We never store your card details.</p>
            </div>}
          </div>
        </Card>
      )}

      <section className="space-y-4">
        {live && <h2 className="text-[17px] font-semibold tracking-tight">{isStripe ? "Switch membership" : "Memberships"}</h2>}
        <div className="grid gap-5 lg:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = live && membership?.plan_id === plan.id;
            let cta: React.ReactNode;
            if (isCurrent) cta = <p className="text-center text-[13px] opacity-60">Your current plan</p>;
            else if (live && isStripe && stripeReady) cta = <ChangePlanButton plan={{ slug: plan.slug, name: plan.name, price: `${formatMoney(plan.price_pence, plan.currency, { compact: true })} / ${billingPeriod(plan)}` }} featured={plan.is_featured} upgrade={plan.price_pence > (membership?.price_pence ?? membership?.plan.price_pence ?? 0)} />;
            else if (live) cta = null;
            else
              cta = (
                <form action={startCheckout}>
                  <input type="hidden" name="plan" value={plan.slug} />
                  <SubmitButton size="lg" variant={plan.is_featured ? "inverse" : "primary"} className="w-full" pendingLabel="Opening secure checkout…" disabled={!stripeReady}>
                    {chosen === plan.slug ? "Continue to payment" : `Join ${plan.name}`}
                  </SubmitButton>
                </form>
              );
            return <PlanCard key={plan.id} plan={plan} classNames={classNames} cta={cta} current={Boolean(isCurrent)} highlight={!live && chosen === plan.slug} />;
          })}
        </div>
        {!stripeReady && !live && <Notice tone="info">Online sign-up opens soon. In the meantime, contact the gym to join.</Notice>}
      </section>

      <Card>
        <CardHeader title="Payment history" description="Receipts for your membership payments." />
        <CardBody className="pt-3">
          {payments.length ? (
            <ul className="divide-y divide-line">
              {payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">{p.description ?? "Membership"}</p>
                    <p className="text-[13px] text-mute">{formatDate(p.paid_at ?? p.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular font-semibold">{formatMoney(p.amount_pence, p.currency)}</span>
                    <Badge tone={p.status === "paid" ? "ok" : p.status === "failed" ? "bad" : "neutral"}>{p.status === "paid" ? "Paid" : p.status === "failed" ? "Failed" : p.status}</Badge>
                    {p.hosted_invoice_url && (
                      <a href={p.hosted_invoice_url} target="_blank" rel="noreferrer" aria-label="View receipt" className="text-mute hover:text-ink"><ReceiptText className="size-4" /></a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={ReceiptText} title="No payments yet" description="Your receipts will appear here after your first payment." className="border-0 bg-transparent py-8" />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
