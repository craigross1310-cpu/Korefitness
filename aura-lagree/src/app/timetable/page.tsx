import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { PageTransition } from "@/components/page-transition";
import { Reveal, RevealLines } from "@/components/reveal";
import { SectionLabel } from "@/components/section-label";
import { TimetableView } from "@/components/timetable-view";
import { ButtonLink } from "@/components/button";
import { booking, policies } from "@/data/studio";
import { sessions } from "@/data/timetable";
import { priceById } from "@/data/pricing";

export const metadata: Metadata = {
  title: "Timetable",
  description:
    "The Aura Lagree Studio weekly class timetable: Foundations, Full Body, Abs & Glutes and Arms & Abs, 7 days a week in Hillington, Glasgow. Check live availability and book.",
  alternates: { canonical: "/timetable" },
};

export default function TimetablePage() {
  const trial = priceById("starter-trial");
  const foundationsCount = sessions.filter((s) => s.classSlug === "foundations").length;

  return (
    <PageTransition>
      {/* Compact hero: this page is about getting to a class fast */}
      <section className="relative overflow-hidden bg-ink pt-32 md:pt-40">
        <div className="mx-auto grid max-w-[1600px] gap-10 px-5 pb-14 md:px-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Reveal y={10}><SectionLabel index="03">Timetable</SectionLabel></Reveal>
            <RevealLines
              immediate
              delay={0.1}
              as="h1"
              className="display mt-8 text-[2.8rem] sm:text-7xl lg:text-[7.2rem]"
              lines={["Find your", <>time to <span className="serif-accent text-glow">move.</span></>]}
            />
          </div>
          <Reveal delay={0.4} className="lg:col-span-4">
            <p className="text-lg leading-relaxed text-ivory/70">
              {sessions.length} classes a week, early mornings to evenings, seven days a week. Every class is 45 minutes with a maximum of 12 people.
            </p>
          </Reveal>
        </div>
        <div className="relative mx-auto h-40 max-w-[1600px] overflow-hidden md:mx-10 md:h-56">
          <Image src="/images/studio-wide.jpg" alt="Megaformers lined up in the Aura Lagree studio" fill preload sizes="100vw" quality={75} className="object-cover object-[center_70%] animate-[heroZoom_18s_ease-out_both] motion-reduce:animate-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-ink/50" />
        </div>
      </section>

      {/* First-timer route */}
      <section className="bg-ink">
        <div className="mx-auto max-w-[1600px] px-5 pt-14 md:px-10">
          <div className="grid gap-px border border-champagne/30 bg-champagne/20 md:grid-cols-12">
            <div className="bg-ink p-7 md:col-span-3 md:p-8">
              <p className="eyebrow text-champagne">New to Lagree?</p>
              <p className="mt-3 text-2xl leading-snug">Your first class in three steps.</p>
            </div>
            {[
              { n: "01", t: `Get the ${trial.name}`, d: `${trial.credits} classes for £${trial.price}, used within 3 weeks.`, href: booking.pricing, cta: "Buy on Arketa" },
              { n: "02", t: "Book a Foundations class", d: `${foundationsCount} each week, marked in gold below.`, href: "/timetable?class=foundations#schedule", cta: "Show Foundations" },
              { n: "03", t: "Arrive 10 minutes early", d: "With grip socks. Doors lock once class begins.", href: "/the-lagree-method#first-class", cta: "What to expect" },
            ].map((s) => (
              <a
                key={s.n}
                href={s.href}
                {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex flex-col justify-between gap-6 bg-ink p-7 transition-colors hover:bg-char md:col-span-3 md:p-8"
              >
                <div>
                  <span className="font-serif text-4xl italic text-champagne/80">{s.n}</span>
                  <p className="mt-4 text-lg">{s.t}</p>
                  <p className="mt-2 text-sm text-ivory/55">{s.d}</p>
                </div>
                <span className="flex items-center gap-2 eyebrow text-ivory/70 group-hover:text-glow">
                  {s.cta} <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Timetable */}
      <section id="schedule" className="scroll-mt-24 bg-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
          <Suspense fallback={<div className="h-[60vh]" />}>
            <TimetableView />
          </Suspense>
        </div>
      </section>

      {/* Policies */}
      <section className="bg-ivory text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
          <SectionLabel>Before you book</SectionLabel>
          <div className="mt-12 grid gap-px bg-ink/10 md:grid-cols-2 lg:grid-cols-4">
            {[
              { t: "Arrive 10 minutes early", d: `Please arrive at least ${policies.arriveEarlyMinutes} minutes before class.` },
              { t: "No late entry", d: policies.lateArrival },
              { t: "12-hour cancellation", d: `${policies.cancellation} ${policies.noShow}` },
              { t: "Grip socks essential", d: "You can't take part without them. Branded crew socks (£10) and unbranded ankle socks (£6) are sold at the studio." },
            ].map((p, i) => (
              <Reveal key={p.t} delay={i * 0.06} className="bg-ivory p-7 md:p-8">
                <span className="crosshair text-umber" aria-hidden />
                <h2 className="display mt-6 text-lg">{p.t}</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-ink/65">{p.d}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <ButtonLink href={booking.schedule} variant="ink">Book on the live schedule</ButtonLink>
            <ButtonLink href="/pricing" variant="outline">Pricing &amp; memberships</ButtonLink>
          </div>
        </div>
      </section>

      {/* Desktop sticky booking CTA */}
      <a
        href={booking.schedule}
        target="_blank"
        rel="noopener noreferrer"
        className="group fixed bottom-8 right-8 z-30 hidden h-14 items-center gap-3 rounded-full bg-champagne pl-6 pr-5 eyebrow text-ink shadow-2xl shadow-black/40 transition-colors hover:bg-glow lg:flex"
      >
        Book a class
        <span className="flex size-8 items-center justify-center rounded-full bg-ink text-ivory transition-transform group-hover:rotate-45">
          <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4" />
        </span>
        <span className="sr-only">(opens the live schedule in a new tab)</span>
      </a>
    </PageTransition>
  );
}
