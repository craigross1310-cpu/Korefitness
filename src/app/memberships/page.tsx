import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand/logo";
import { classNameMap, getActivePlans, getClassTypes, getGymSettings, whatsappLink } from "@/lib/data/public";
import { billingAdverb, billingPeriod, formatMoney } from "@/lib/format";
import { noticeLabel } from "@/lib/billing/notice";
import { ButtonLink } from "@/components/ui/button";
import { PlanCard } from "@/components/member/plan-card";
import { PublicPage } from "@/components/site/public-page";

export const metadata: Metadata = { title: "Memberships & pricing", description: "Memberships, drop-in prices and how billing works at Kore Fitness & Nutrition." };

export default async function MembershipsPage() {
  const [plans, types, settings] = await Promise.all([getActivePlans(), getClassTypes(), getGymSettings()]);
  const names = classNameMap(types);
  const dropIns = types.filter((t) => t.drop_in_price_pence != null);
  const notice = noticeLabel(settings?.cancellation_notice_days ?? 0);
  const period = plans[0] ? billingAdverb(plans[0]) : "monthly";
  const wa = whatsappLink(settings?.whatsapp_number, "Hi Kore! I'd like to book a drop-in session.");
  return (
    <PublicPage
      eyebrow="Memberships & pricing"
      title={<>Find your<br />membership.</>}
      intro={<>Every membership includes an online training plan. Billed {period}, paid securely by card{notice ? `, with ${notice} to cancel` : ""}.</>}
    >
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-5 lg:grid-cols-3">
          {plans.map((p) => (
            <PlanCard
              key={p.id}
              plan={p}
              classNames={names}
              cta={<ButtonLink href={`/signup?plan=${p.slug}`} size="lg" variant={p.is_featured ? "inverse" : "primary"} className="w-full">Join {p.name}</ButtonLink>}
            />
          ))}
        </div>
      </section>

      <section className="bg-bone/60 py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-2">
          {dropIns.length > 0 && (
            <div>
              <p className="eyebrow">Not ready to commit?</p>
              <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight">Drop-in sessions</h2>
              <ul className="mt-8 divide-y divide-line rounded-3xl bg-white px-6 ring-1 ring-line shadow-soft">
                {dropIns.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-semibold">{t.name}</p>
                      <p className="text-[13px] text-mute">{t.default_duration_minutes} minutes</p>
                    </div>
                    <p className="tabular font-display text-2xl font-semibold">{formatMoney(t.drop_in_price_pence!, "gbp", { compact: true })}</p>
                  </li>
                ))}
              </ul>
              {wa && (
                <ButtonLink href={wa} target="_blank" rel="noreferrer" variant="secondary" className="mt-5"><WhatsAppIcon className="size-4" /> Book a drop-in on WhatsApp</ButtonLink>
              )}
            </div>
          )}
          <div>
            <p className="eyebrow">Good to know</p>
            <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight">How it works</h2>
            <ul className="mt-8 space-y-4 text-[15px] leading-relaxed text-graphite">
              <li><span className="font-semibold text-ink">Billed {period}.</span> Your first payment is taken when you join, then automatically every {plans[0] ? billingPeriod(plans[0]) : "month"} after that.</li>
              {notice && <li><span className="font-semibold text-ink">{notice[0].toUpperCase() + notice.slice(1)} to cancel.</span> Cancel from your account at any time. Your membership ends on the first billing date after the notice period.</li>}
              <li><span className="font-semibold text-ink">Card details stay with Stripe.</span> We never see or store your card number.</li>
              <li><span className="font-semibold text-ink">Book in the app.</span> See live spaces, join waiting lists and manage your bookings.</li>
            </ul>
            <Link href="/faqs" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-mute hover:text-ink">More questions answered <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>
    </PublicPage>
  );
}
