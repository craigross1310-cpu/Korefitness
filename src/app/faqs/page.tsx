import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { addressLines, classNameMap, getActivePlans, getClassTypes, getGymSettings, whatsappLink } from "@/lib/data/public";
import { billingAdverb, billingPeriod, describeAccess, formatMoney } from "@/lib/format";
import { noticeLabel } from "@/lib/billing/notice";
import { ButtonLink } from "@/components/ui/button";
import { PublicPage } from "@/components/site/public-page";

export const metadata: Metadata = { title: "FAQs", description: "Booking, memberships, cancellations and drop-ins at Kore Fitness & Nutrition." };

const hours = (min: number) => {
  const h = min / 60;
  return Number.isInteger(h) ? `${h} hour${h === 1 ? "" : "s"}` : `${min} minutes`;
};

/** Every answer is built from the gym's live settings, so it can't drift from the real rules. */
export default async function FaqsPage() {
  const [settings, plans, types] = await Promise.all([getGymSettings(), getActivePlans(), getClassTypes()]);
  const names = classNameMap(types);
  const notice = noticeLabel(settings?.cancellation_notice_days ?? 0);
  const cutoff = settings?.cancellation_cutoff_minutes ?? 0;
  const promote = settings?.waitlist_auto_promote_cutoff_minutes ?? 0;
  const dropIns = types.filter((t) => t.drop_in_price_pence != null);
  const address = addressLines(settings);
  const wa = whatsappLink(settings?.whatsapp_number);
  const period = plans[0] ? billingAdverb(plans[0]) : "monthly";

  const faqs: { q: string; a: React.ReactNode }[] = [
    {
      q: "Which membership is right for me?",
      a: (
        <ul className="space-y-1.5">
          {plans.map((p) => (
            <li key={p.id}><span className="font-semibold text-ink">{p.name}</span> ({formatMoney(p.price_pence, p.currency, { compact: true })} / {billingPeriod(p)}): {describeAccess(p, names)}.</li>
          ))}
        </ul>
      ),
    },
    { q: "How do I book a session?", a: `Sign in to the app and pick a session from the timetable. You can book up to ${settings?.booking_window_days ?? 14} days ahead and you'll get an email to confirm.` },
    {
      q: "What happens if a session is full?",
      a: `Join the waiting list. If a space opens up${promote ? ` more than ${hours(promote)} before the start` : ""}, the next person is booked in automatically and emailed.${promote ? ` Closer to the start, everyone on the list is emailed that a space is free.` : ""}`,
    },
    {
      q: "Can I cancel a booking?",
      a: cutoff > 0
        ? `Yes, in the app, up to ${hours(cutoff)} before the session starts. That gives someone on the waiting list time to take your space.`
        : "Yes, in the app, right up until the session starts.",
    },
    { q: "How long are sessions?", a: "Every session is one hour and is coached. There's no open gym." },
    { q: "How does billing work?", a: `Memberships are billed ${period} by card through Stripe. We never see or store your card details. You can update your card from your account.` },
    {
      q: "How do I cancel my membership?",
      a: notice
        ? `Cancel from your account at any time. Memberships need ${notice}, so yours runs until the first billing date after that and then stops. You can keep booking until then.`
        : "Cancel from your account at any time. Your membership runs to the end of the period you've paid for.",
    },
    ...(dropIns.length
      ? [{ q: "Can I drop in without a membership?", a: `Yes: ${dropIns.map((t) => `${t.name} ${formatMoney(t.drop_in_price_pence!, "gbp", { compact: true })}`).join(", ")}. Message us${wa ? " on WhatsApp" : ""} to book a space.` }]
      : []),
    ...(address.length || settings?.opening_hours
      ? [{ q: "Where are you, and when are you open?", a: <>{address.length > 0 && <span className="block">{address.join(", ")}.</span>}{settings?.opening_hours && <span className="mt-1 block whitespace-pre-line">{settings.opening_hours}</span>}</> }]
      : []),
  ];

  return (
    <PublicPage eyebrow="FAQs" title={<>Questions,<br />answered.</>} intro="Booking, memberships, cancellations and drop-ins. Can't see your question? Get in touch.">
      <section className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="divide-y divide-line rounded-3xl bg-white ring-1 ring-line shadow-soft">
          {faqs.map((f, i) => (
            <details key={f.q} className="group px-6 py-1" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16px] font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus className="size-4 shrink-0 text-mute transition group-open:rotate-45" />
              </summary>
              <div className="pb-5 text-[15px] leading-relaxed text-graphite">{f.a}</div>
            </details>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/contact">Contact us</ButtonLink>
          <ButtonLink href="/memberships" variant="secondary">View memberships</ButtonLink>
        </div>
      </section>
    </PublicPage>
  );
}
