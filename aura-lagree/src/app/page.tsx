import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PageTransition } from "@/components/page-transition";
import { ButtonLink } from "@/components/button";
import { Reveal, RevealLines, ParallaxImage } from "@/components/reveal";
import { SectionLabel } from "@/components/section-label";
import { Marquee } from "@/components/marquee";
import { TempoDiagram } from "@/components/tempo-diagram";
import { ExperienceScroller } from "@/components/experience-scroller";
import { ClassIndex } from "@/components/class-index";
import { Testimonials } from "@/components/testimonials";
import { InstagramGallery } from "@/components/instagram-gallery";
import { CtaBand } from "@/components/cta-band";
import { studio } from "@/data/studio";

export const metadata: Metadata = {
  title: { absolute: "Aura Lagree Studio | Stronger Than You Think | Lagree in Glasgow" },
  description:
    "Discover a different kind of strength at Glasgow's home of Lagree. 45-minute, high intensity, low impact Megaformer classes in Hillington. Book your first class.",
  alternates: { canonical: "/" },
};

const principles = [
  "High intensity",
  "Low impact",
  "Time under tension",
  "Controlled movement",
  "Muscular endurance",
  "Core strength",
  "Full-body conditioning",
];

const experience = [
  {
    title: "Small-group studio",
    stat: `Max ${studio.classCapacity} per class`,
    body: "Every class is capped at twelve, so your instructor sees every rep. Book your Megaformer, and it's yours for the next 45 minutes.",
    image: "/images/reserved.jpg",
    alt: "A Reserved sign on a Megaformer carriage",
  },
  {
    title: "The Megaformer",
    stat: "Specialist equipment",
    body: "Lagree is built around a specialist machine with stronger resistance than a Pilates reformer: a moving carriage, springs, cables and platforms that keep muscles loaded from every angle.",
    image: "/images/studio-wide.jpg",
    alt: "A row of Megaformers in the Aura Lagree studio",
  },
  {
    title: "Hands-on guidance",
    stat: "Expert instructors",
    body: "Experienced instructors observe every client, offering clear cues and hands-on corrections so your form and alignment stay right as the intensity rises.",
    image: "/images/lunge-portrait.jpg",
    alt: "A client holding a lunge on the Megaformer",
  },
  {
    title: "Slow. Controlled. Relentless.",
    stat: "The signature shake",
    body: "Movements are slow and deliberate, with no momentum to hide behind. Expect to shake, sweat and feel the burn the following day.",
    image: "/images/instructor-step.jpg",
    alt: "An instructor stepping onto a Megaformer",
  },
  {
    title: "A room that lifts you",
    stat: "Welcoming, whatever your level",
    body: "Warm light, good music and a genuinely warm welcome. First-timers and regulars train side by side, and instructors make sure everyone is looked after, whatever their level.",
    image: "/images/class-in-session.jpg",
    alt: "Clients smiling mid-class",
  },
];

export default function HomePage() {
  return (
    <PageTransition>
      {/* ───────────────────────── HERO ───────────────────────── */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink grain">
        <div className="absolute inset-0 -z-10 animate-[heroZoom_22s_ease-out_both] motion-reduce:animate-none">
          <Image
            src="/images/studio-wide.jpg"
            alt="The Aura Lagree studio: a row of black Megaformers beneath the AURA LAGREE wall lettering and warm wall lights"
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            quality={80}
            className="object-cover object-[60%_center]"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/45 to-ink/40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/75 via-ink/20 to-transparent" />

        <div className="mx-auto w-full max-w-[1600px] px-5 pb-12 pt-36 md:px-10 md:pb-16">
          <Reveal y={10}>
            <SectionLabel>{studio.claim} · Hillington</SectionLabel>
          </Reveal>
          <RevealLines
            immediate
            delay={0.2}
            as="h1"
            className="display mt-8 text-[3.2rem] sm:text-7xl md:text-8xl xl:text-[10.5rem]"
            lines={[
              "Stronger",
              <>
                than you <span className="serif-accent text-glow">think.</span>
              </>,
            ]}
          />
          <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:items-end">
            <Reveal delay={0.6} className="md:col-span-5">
              <p className="max-w-md text-lg leading-relaxed text-ivory/80 md:text-xl">
                Discover a different kind of strength at Glasgow&apos;s home of Lagree.
              </p>
            </Reveal>
            <Reveal delay={0.75} className="flex flex-wrap gap-3 md:col-span-7 md:justify-end">
              <ButtonLink href="/timetable">Book your first class</ButtonLink>
              <ButtonLink href="/the-lagree-method" variant="outline">Discover the method</ButtonLink>
            </Reveal>
          </div>
          <Reveal delay={1} className="mt-14 flex items-center justify-between border-t border-ivory/15 pt-6 eyebrow text-ivory/55">
            <span className="flex gap-6 md:gap-10">
              <span>45 min</span>
              <span>Max 12</span>
              <span className="hidden sm:inline">High intensity · Low impact</span>
            </span>
            <a href="#intro" className="flex items-center gap-3 transition-colors hover:text-ivory">
              Scroll <ArrowDown aria-hidden strokeWidth={1.25} className="size-4 animate-bounce motion-reduce:animate-none" />
            </a>
          </Reveal>
        </div>
      </section>

      <Marquee
        className="border-y border-ivory/10 bg-ink py-6 display text-sm text-ivory/60 md:text-base"
        items={["High intensity", "Low impact", "Time under tension", "45 minutes", "Full body", "It's not Pilates", "It's Lagree"]}
      />

      {/* ───────────────────────── INTRODUCTION ───────────────────────── */}
      <section id="intro" className="relative bg-ivory text-ink">
        <div className="mx-auto grid max-w-[1600px] gap-16 px-5 py-24 md:px-10 md:py-40 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionLabel index="01">Introducing Aura</SectionLabel>
            <RevealLines
              className="display mt-10 text-[2.7rem] sm:text-6xl lg:text-[5.6rem]"
              lines={["Not your", "typical", <><span className="serif-accent text-umber">workout.</span></>]}
            />
            <Reveal delay={0.1} className="mt-12 grid gap-8 md:grid-cols-2 md:gap-12">
              <p className="text-lg leading-relaxed text-ink/75">
                Aura Lagree Studio is Glasgow&apos;s first studio dedicated to the Lagree Method: a precision-focused technique designed to
                powerfully strengthen, tighten and sculpt muscles while minimising strain on joints and connective tissue.
              </p>
              <p className="text-lg leading-relaxed text-ink/75">
                Slow, controlled movements against constant resistance build strength and endurance without the pounding of high-impact
                training. It&apos;s tough on muscles, gentle on joints, and over in 45 minutes. Prepare to shake.
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-4">
              <ButtonLink href="/the-lagree-method" variant="ink">How Lagree works</ButtonLink>
              <p className="eyebrow text-ink/50">It&apos;s not Pilates. It&apos;s Lagree.</p>
            </Reveal>
          </div>
          <div className="relative lg:col-span-5">
            <ParallaxImage
              src="/images/lunge-portrait.jpg"
              alt="A client in a deep lunge on the Megaformer beneath the Aura Lagree lettering"
              className="aspect-[3/4] w-full lg:mt-24"
              sizes="(min-width:1024px) 40vw, 100vw"
              imgClassName="object-[center_30%]"
            />
            <Reveal delay={0.3} className="absolute -bottom-10 -left-4 bg-ink p-6 text-ivory md:-left-16 md:p-8">
              <p className="text-5xl font-light tabular-nums md:text-6xl">45</p>
              <p className="mt-2 eyebrow text-ivory/60">Minutes. That&apos;s it.</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────────────────── THE AURA EXPERIENCE ───────────────────────── */}
      <section className="relative bg-ink">
        <div className="mx-auto max-w-[1600px] px-5 pt-24 md:px-10 md:pt-40">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="02">The Aura experience</SectionLabel>
              <RevealLines
                className="display mt-10 text-[2.5rem] sm:text-6xl lg:text-[5rem]"
                lines={["Forty-five", "minutes that", <><span className="serif-accent text-glow">belong</span> to you.</>]}
              />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <p className="text-lg leading-relaxed text-ivory/65">
                From the moment the door locks behind the last arrival, the room is yours: warm light, a Megaformer with your name on it, and
                an instructor who&apos;s watching every rep.
              </p>
            </Reveal>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-[1600px] px-5 pb-16 md:mt-20 md:px-10 md:pb-24">
          <ExperienceScroller items={experience} />
        </div>
      </section>

      {/* ───────────────────────── THE METHOD ───────────────────────── */}
      <section className="relative overflow-hidden bg-coal">
        <div className="mx-auto grid max-w-[1600px] gap-16 px-5 py-24 md:px-10 md:py-40 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionLabel index="03">The method</SectionLabel>
            <RevealLines
              className="display mt-10 text-[2.4rem] sm:text-6xl lg:text-[4.6rem]"
              lines={["45 minutes.", "Full body.", <><span className="serif-accent text-glow">Total</span> focus.</>]}
            />
            <Reveal delay={0.1} className="mt-10 space-y-6 text-lg leading-relaxed text-ivory/70">
              <p>
                Lagree may look like reformer Pilates. It isn&apos;t. It&apos;s a high intensity, low impact strength and endurance workout,
                performed on a specialist machine with stronger resistance and built on body-building principles like time under tension and
                progressive overload.
              </p>
              <p>
                There&apos;s no jumping and no heavy impact. Just slow, controlled movement that keeps your muscles working from the first count
                to the last.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <ul className="mt-10 flex flex-wrap gap-2">
                {principles.map((p) => (
                  <li key={p} className="rounded-full border border-ivory/15 px-4 py-2 text-sm text-ivory/80">{p}</li>
                ))}
              </ul>
            </Reveal>
          </div>
          <div className="flex flex-col justify-center lg:col-span-5 lg:col-start-8">
            <Reveal className="border border-ivory/10 bg-ink/60 p-8 md:p-12">
              <p className="eyebrow text-ivory/50">Why slow works</p>
              <p className="mt-4 text-2xl leading-snug md:text-3xl">
                Same movement. <span className="serif-accent text-glow">Very</span> different load.
              </p>
              <div className="mt-12">
                <TempoDiagram />
              </div>
              <Link href="/the-lagree-method" className="group mt-12 inline-flex items-center gap-3 eyebrow text-ivory/80 hover:text-glow">
                Meet the method <ArrowRight aria-hidden strokeWidth={1.25} className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────────────────── CLASSES ───────────────────────── */}
      <section className="bg-paper text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-40">
          <div className="mb-14 grid gap-8 md:mb-20 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="04">Classes</SectionLabel>
              <RevealLines className="display mt-10 text-[2.5rem] sm:text-6xl lg:text-[4.6rem]" lines={["Four ways", <>to <span className="serif-accent text-umber">shake.</span></>]} />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <p className="text-lg leading-relaxed text-ink/65">
                Every class follows the official Lagree methodology. New? Start with Foundations, then find your favourite.
              </p>
            </Reveal>
          </div>
          <ClassIndex />
          <Reveal className="mt-14 flex flex-wrap gap-3">
            <ButtonLink href="/classes" variant="ink">Explore all classes</ButtonLink>
            <ButtonLink href="/timetable" variant="outline">View the timetable</ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* ───────────────────────── SOCIAL PROOF ───────────────────────── */}
      <section className="relative bg-bone text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <SectionLabel index="05" className="mb-14">In their words</SectionLabel>
          <Testimonials />
        </div>
      </section>

      {/* ───────────────────────── INSTAGRAM ───────────────────────── */}
      <section className="bg-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-40">
          <div className="mb-14 flex flex-col gap-8 md:mb-20 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="06">From the studio</SectionLabel>
              <RevealLines className="display mt-10 text-[2.2rem] sm:text-6xl lg:text-[4.4rem]" lines={[<><span className="serif-accent normal-case text-glow">@</span>auralagree</>, "studio"]} />
            </div>
            <Reveal delay={0.1}>
              <ButtonLink href={studio.instagramUrl} variant="outline">Follow on Instagram</ButtonLink>
            </Reveal>
          </div>
          <InstagramGallery />
        </div>
      </section>

      {/* ───────────────────────── FINAL CTA ───────────────────────── */}
      <CtaBand />
    </PageTransition>
  );
}
