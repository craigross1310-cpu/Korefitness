import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "lucide-react";
import { PageTransition } from "@/components/page-transition";
import { PageHero } from "@/components/page-hero";
import { ButtonLink } from "@/components/button";
import { Reveal, RevealLines, ParallaxImage } from "@/components/reveal";
import { SectionLabel } from "@/components/section-label";
import { ClassFinder } from "@/components/class-finder";
import { ClassIndex } from "@/components/class-index";
import { CtaBand } from "@/components/cta-band";
import { classes, type ClassType } from "@/data/classes";
import { dayNames, sessions } from "@/data/timetable";
import { booking } from "@/data/studio";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Classes",
  description:
    "Foundations, Full Body, Abs & Glutes and Arms & Abs: every 45-minute class at Aura Lagree Studio follows the official Lagree methodology. Find the right class for you.",
  alternates: { canonical: "/classes" },
};

function slotsFor(c: ClassType) {
  return sessions
    .filter((s) => s.classSlug === c.slug)
    .map((s) => ({ key: `${s.day}-${s.time}`, label: `${dayNames[s.day].slice(0, 3)} ${s.time}`, title: s.title }));
}

function Facts({ c, tone }: { c: ClassType; tone: "dark" | "light" }) {
  const muted = tone === "dark" ? "text-ivory/50" : "text-ink/50";
  const line = tone === "dark" ? "border-ivory/12" : "border-ink/12";
  return (
    <dl className={cn("grid grid-cols-3 border-y", line)}>
      {[
        ["Duration", `${c.duration} min`],
        ["Level", c.level],
        ["Per week", `${slotsFor(c).length} ${slotsFor(c).length === 1 ? "class" : "classes"}`],
      ].map(([k, v], i) => (
        <div key={k} className={cn("py-5", i > 0 && "border-l pl-5", line)}>
          <dt className={cn("eyebrow text-[10px]!", muted)}>{k}</dt>
          <dd className="mt-2 text-[15px] leading-snug">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Lists({ c, tone }: { c: ClassType; tone: "dark" | "light" }) {
  const muted = tone === "dark" ? "text-ivory/65" : "text-ink/65";
  const accent = tone === "dark" ? "text-champagne" : "text-umber";
  return (
    <div className="grid gap-10 sm:grid-cols-2">
      <div>
        <h4 className={cn("eyebrow", accent)}>What to expect</h4>
        <ul className={cn("mt-5 space-y-3", muted)}>
          {c.expect.map((e) => (
            <li key={e} className="flex gap-3"><Check aria-hidden strokeWidth={1.25} className={cn("mt-1 size-4 shrink-0", accent)} />{e}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className={cn("eyebrow", accent)}>Suited to</h4>
        <ul className={cn("mt-5 space-y-3", muted)}>
          {c.suitedTo.map((e) => (
            <li key={e} className="flex gap-3"><Check aria-hidden strokeWidth={1.25} className={cn("mt-1 size-4 shrink-0", accent)} />{e}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Slots({ c, tone }: { c: ClassType; tone: "dark" | "light" }) {
  const slots = slotsFor(c);
  return (
    <div>
      <p className={cn("eyebrow", tone === "dark" ? "text-ivory/45" : "text-ink/45")}>On the published timetable</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {slots.map((s) => (
          <li key={s.key} className={cn("border px-3 py-1.5 text-sm tabular-nums", tone === "dark" ? "border-ivory/15 text-ivory/80" : "border-ink/15 text-ink/80")}>
            {s.label}
            {s.title.endsWith("AM") && <span className="ml-1.5 text-xs opacity-50">AM</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Ctas({ c, tone }: { c: ClassType; tone: "dark" | "light" }) {
  return (
    <div className="flex flex-wrap gap-3">
      <ButtonLink href={booking.schedule} variant={tone === "dark" ? "solid" : "ink"}>Book {c.name}</ButtonLink>
      <ButtonLink href={`/timetable?class=${c.slug}#schedule`} variant="outline">See times</ButtonLink>
    </div>
  );
}

export default function ClassesPage() {
  const [foundations, fullBody, absGlutes, armsAbs] = classes;
  return (
    <PageTransition>
      <PageHero
        index="02"
        label="Classes"
        lines={["One method.", <>Four ways to <span className="serif-accent text-glow">shake.</span></>]}
        intro="Each of our classes follows the official Lagree methodology: 45 minutes combining strength, endurance, cardio, balance and core training through slow, controlled movements."
        image="/images/class-in-session.jpg"
        alt="A full class at Aura Lagree working on the Megaformers"
        imagePosition="center 40%"
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#finder">Find my class</ButtonLink>
          <ButtonLink href="/timetable" variant="outline">View the timetable</ButtonLink>
        </div>
      </PageHero>

      {/* At a glance (moved from the home page) */}
      <section className="bg-paper text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-32">
          <div className="mb-14 grid gap-8 md:mb-20 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="01">At a glance</SectionLabel>
              <RevealLines className="display mt-10 text-[2.5rem] sm:text-6xl lg:text-[4.6rem]" lines={["Every class,", <>at a <span className="serif-accent text-umber">glance.</span></>]} />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <p className="text-lg leading-relaxed text-ink/65">
                Every class follows the official Lagree methodology. New? Start with Foundations, then find your favourite.
              </p>
            </Reveal>
          </div>
          <ClassIndex />
        </div>
      </section>

      {/* Class finder */}
      <section id="finder" className="scroll-mt-24 bg-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-32">
          <div className="mb-12 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="02">Class finder</SectionLabel>
              <RevealLines className="display mt-10 text-[2.2rem] sm:text-5xl lg:text-[4rem]" lines={["Which class", <>is <span className="serif-accent text-glow">yours?</span></>]} />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <p className="leading-relaxed text-ivory/60">Two quick questions. No overwhelm. You can always ask your instructor on the day.</p>
            </Reveal>
          </div>
          <Reveal><ClassFinder /></Reveal>
        </div>
      </section>

      {/* FOUNDATIONS: split, image left, warm paper */}
      <section id={foundations.slug} className="scroll-mt-20 bg-paper text-ink">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-24 md:px-10 md:py-36 lg:grid-cols-12 lg:gap-20">
          <div className="relative lg:col-span-5">
            <ParallaxImage src={foundations.image} alt={foundations.imageAlt} className="aspect-[3/4] lg:sticky lg:top-28" sizes="(min-width:1024px) 40vw, 100vw" imgClassName="object-[center_25%]" />
            <span className="absolute left-5 top-5 bg-champagne px-3 py-2 eyebrow text-ink">Start here</span>
          </div>
          <div className="lg:col-span-7">
            <SectionLabel index="03">{foundations.kicker}</SectionLabel>
            <RevealLines className="display mt-8 text-[2.6rem] sm:text-6xl lg:text-[4.6rem] xl:text-[5.6rem]" lines={[foundations.name]} />
            <Reveal delay={0.1}>
              <p className="serif-accent mt-6 text-3xl leading-tight text-umber md:text-4xl">&ldquo;{foundations.quote}&rdquo;</p>
            </Reveal>
            <Reveal delay={0.15} className="mt-10 space-y-5 text-lg leading-relaxed text-ink/75">
              {foundations.description.map((d) => <p key={d}>{d}</p>)}
            </Reveal>
            <Reveal delay={0.2} className="mt-12 space-y-12">
              <Facts c={foundations} tone="light" />
              <Lists c={foundations} tone="light" />
              <Slots c={foundations} tone="light" />
              <Ctas c={foundations} tone="light" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* FULL BODY: full-bleed photograph with overlaid editorial panel */}
      <section id={fullBody.slug} className="relative isolate scroll-mt-20 overflow-hidden bg-ink">
        <ParallaxImage src={fullBody.image} alt={fullBody.imageAlt} className="absolute! inset-0 -z-10" reveal={false} strength={90} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-40">
          <div className="max-w-3xl">
            <SectionLabel index="04">{fullBody.kicker}</SectionLabel>
            <RevealLines className="display mt-8 text-5xl sm:text-7xl lg:text-[7.5rem]" lines={["Full", "Body"]} />
            <Reveal delay={0.1} className="mt-10 space-y-5 text-lg leading-relaxed text-ivory/75">
              {fullBody.description.map((d) => <p key={d}>{d}</p>)}
            </Reveal>
            <Reveal delay={0.15} className="mt-12 space-y-12">
              <Facts c={fullBody} tone="dark" />
              <p className="text-sm text-ivory/50">{fullBody.levelNote} Early-morning sessions are listed as Full Body AM.</p>
              <Lists c={fullBody} tone="dark" />
              <Slots c={fullBody} tone="dark" />
              <Ctas c={fullBody} tone="dark" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ABS & GLUTES: typographic, image right offset */}
      <section id={absGlutes.slug} className="scroll-mt-20 bg-bone text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <SectionLabel index="05">{absGlutes.kicker}</SectionLabel>
          <RevealLines className="display mt-8 text-[3.2rem] sm:text-7xl lg:text-[8rem]" lines={["Abs &", <><span className="serif-accent text-umber">Glutes</span></>]} />
          <div className="mt-14 grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Reveal className="space-y-5 text-lg leading-relaxed text-ink/75">
                {absGlutes.description.map((d) => <p key={d}>{d}</p>)}
              </Reveal>
              <Reveal delay={0.1} className="mt-10">
                <p className="eyebrow text-ink/45">Focus</p>
                <ul className="mt-4 grid grid-cols-2 gap-px bg-ink/10">
                  {absGlutes.focus.map((f, i) => (
                    <li key={f} className="flex items-center justify-between bg-bone py-5 pr-4">
                      <span className="text-lg">{f}</span>
                      <span className="text-xs tabular-nums text-ink/35">0{i + 1}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.15} className="mt-12 space-y-12">
                <Facts c={absGlutes} tone="light" />
                <p className="text-sm text-ink/55">{absGlutes.levelNote}</p>
                <Slots c={absGlutes} tone="light" />
                <Ctas c={absGlutes} tone="light" />
              </Reveal>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <ParallaxImage src={absGlutes.image} alt={absGlutes.imageAlt} className="aspect-[4/5] lg:-mt-48" sizes="(min-width:1024px) 40vw, 100vw" />
              <Reveal className="mt-6">
                <p className="serif-accent text-3xl text-umber">{absGlutes.quote}</p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ARMS & ABS: compact horizontal band */}
      <section id={armsAbs.slug} className="scroll-mt-20 bg-coal">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-24 md:px-10 md:py-32 lg:grid-cols-12">
          <div className="relative aspect-[16/10] overflow-hidden lg:col-span-7 lg:aspect-auto">
            <Image src={armsAbs.image} alt={armsAbs.imageAlt} fill sizes="(min-width:1024px) 55vw, 100vw" quality={75} className="object-cover object-[30%_center]" />
            <div className="absolute inset-0 bg-ink/30" />
            <p className="display absolute bottom-6 left-6 text-5xl md:text-7xl">Arms &amp; Abs</p>
          </div>
          <div className="lg:col-span-5">
            <SectionLabel index="06">{armsAbs.kicker}</SectionLabel>
            <Reveal className="mt-8 space-y-5 text-lg leading-relaxed text-ivory/75">
              <p>{armsAbs.summary}</p>
              {armsAbs.description.map((d) => <p key={d}>{d}</p>)}
            </Reveal>
            <Reveal delay={0.1} className="mt-10 space-y-10">
              <Facts c={armsAbs} tone="dark" />
              <Lists c={armsAbs} tone="dark" />
              <Slots c={armsAbs} tone="dark" />
              <Ctas c={armsAbs} tone="dark" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Timetable CTA */}
      <section className="bg-ivory text-ink">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-10 px-5 py-20 md:flex-row md:items-center md:justify-between md:px-10 md:py-28">
          <div>
            <p className="eyebrow text-ink/50">Also on the schedule</p>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/70">
              Occasional Mixed Ability classes and seasonal specials appear on the live schedule. Every class is 45 minutes and capped at 12.
            </p>
          </div>
          <ButtonLink href="/timetable" variant="ink" className="h-16! px-10! text-[12px]!">View the timetable</ButtonLink>
        </div>
      </section>

      <CtaBand />
    </PageTransition>
  );
}
