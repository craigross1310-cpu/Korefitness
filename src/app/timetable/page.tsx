import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getClassTypes, getGymSettings, getWeeklyTimetable } from "@/lib/data/public";
import { formatMoney } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { PublicPage } from "@/components/site/public-page";
import { WeekGrid, classTones } from "@/components/site/week-grid";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Timetable", description: "The weekly class timetable at Kore Fitness & Nutrition, Glasgow." };

export default async function TimetablePage() {
  const [slots, types, settings] = await Promise.all([getWeeklyTimetable(), getClassTypes(), getGymSettings()]);
  const tones = classTones(slots);
  const scheduled = types.filter((t) => tones.has(t.id));
  const cutoffHours = Math.round((settings?.cancellation_cutoff_minutes ?? 0) / 60);
  return (
    <PublicPage
      eyebrow="Weekly timetable"
      title={<>Early starts.<br />Every week.</>}
      intro={<>Every session is coached and lasts one hour. Members book in the app, and spaces are capped so you always get coached properly.</>}
      aside={<ButtonLink href="/classes" variant="inverse" size="lg">Book a session <ArrowRight className="size-4" /></ButtonLink>}
    >
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        {slots.length ? <WeekGrid slots={slots} /> : <p className="text-mute">The timetable will be published here soon.</p>}
      </section>

      {scheduled.length > 0 && (
        <section className="bg-bone/60 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <p className="eyebrow">The sessions</p>
            <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight">What&apos;s on</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {scheduled.map((t) => {
                const tone = tones.get(t.id)!;
                const count = slots.filter((s) => s.classId === t.id).length;
                const cap = Math.max(...slots.filter((s) => s.classId === t.id).map((s) => s.capacity));
                return (
                  <article key={t.id} className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-line shadow-soft">
                    <span className={cn("size-3 rounded-full", tone.dot)} aria-hidden />
                    <h3 className="mt-4 text-lg font-semibold tracking-tight">{t.name}</h3>
                    {t.description && <p className="mt-2 flex-1 text-[15px] leading-relaxed text-mute">{t.description}</p>}
                    <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4 text-[13px]">
                      <div><dt className="text-mute">Per week</dt><dd className="tabular font-semibold">{count}</dd></div>
                      <div><dt className="text-mute">Max</dt><dd className="tabular font-semibold">{cap} people</dd></div>
                      <div><dt className="text-mute">Drop-in</dt><dd className="tabular font-semibold">{t.drop_in_price_pence != null ? formatMoney(t.drop_in_price_pence, "gbp", { compact: true }) : "Members only"}</dd></div>
                    </dl>
                  </article>
                );
              })}
            </div>
            <p className="mt-8 max-w-2xl text-[14px] leading-relaxed text-mute">
              Full? Join the waiting list in the app. If a space opens up, you&apos;re booked in automatically and emailed.
              {cutoffHours > 0 && ` Can't make it? Cancel at least ${cutoffHours} hours before so someone else can have your space.`}
            </p>
          </div>
        </section>
      )}
    </PublicPage>
  );
}
