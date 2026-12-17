import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { PageTransition } from "@/components/page-transition";
import { ButtonLink } from "@/components/button";
import { Reveal, RevealLines, ParallaxImage } from "@/components/reveal";
import { SectionLabel } from "@/components/section-label";
import { Marquee } from "@/components/marquee";
import { HoverIndex, type IndexItem } from "@/components/hover-index";
import { Testimonials } from "@/components/testimonials";
import { InstagramGallery } from "@/components/instagram-gallery";
import { CtaBand } from "@/components/cta-band";
import { studio } from "@/data/studio";
import { sessions } from "@/data/timetable";
import { priceById } from "@/data/pricing";

export const metadata: Metadata = {
  title: { absolute: "Aura Lagree Studio | Stronger Than You Think | Lagree in Glasgow" },
  description:
    "Discover a different kind of strength at Glasgow's home of Lagree. 45-minute, high intensity, low impact Megaformer classes in Hillington. Book your first class.",
  alternates: { canonical: "/" },
};

const trial = priceById("starter-trial");

/** The home page is the front door: one line per sub-page, with the detail living there. */
const explore: IndexItem[] = [
  {
    href: "/the-lagree-method",
    title: "The Method",
    summary: "45 minutes. Full body. Total focus. Why slow, controlled movement builds serious strength.",
    kicker: "Not Pilates",
    image: "/images/instructor-step.jpg",
  },
  {
    href: "/classes",
    title: "Classes",
    summary: "Foundations, Full Body, Abs & Glutes and Arms & Abs. Find the one that's right for you.",
    kicker: "Start with Foundations",
    image: "/images/class-in-session.jpg",
  },
  {
    href: "/timetable",
    title: "Timetable",
    summary: `${sessions.length} classes a week, seven days a week, from 06:30.`,
    kicker: "Book a class",
    image: "/images/studio-wide.jpg",
  },
  {
    href: "/pricing",
    title: "Pricing",
    summary: `New to Lagree? The ${trial.name} is ${trial.credits} classes for £${trial.price}.`,
    kicker: "From £25",
    image: "/images/reserved.jpg",
  },
  {
    href: "/about",
    title: "The Studio",
    summary: "Small classes, expert instructors, showers and lockers, in Hillington, Glasgow.",
    kicker: "Visit us",
    image: "/images/lunge-portrait.jpg",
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
        <div className="mx-auto grid max-w-[1600px] gap-16 px-5 py-24 md:px-10 md:py-36 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionLabel index="01">Introducing Aura</SectionLabel>
            <RevealLines
              className="display mt-10 text-[2.7rem] sm:text-6xl lg:text-[5.6rem]"
              lines={["Not your", "typical", <><span className="serif-accent text-umber">workout.</span></>]}
            />
            <Reveal delay={0.1} className="mt-12 max-w-xl">
              <p className="text-lg leading-relaxed text-ink/75">
                Glasgow&apos;s first Lagree studio. Slow, controlled movements against constant resistance build strength and endurance,
                tough on muscles and gentle on joints, in 45 minutes. Prepare to shake.
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-4">
              <ButtonLink href="/the-lagree-method" variant="ink">How Lagree works</ButtonLink>
              <p className="eyebrow text-ink/50">It&apos;s not Pilates. It&apos;s Lagree.</p>
            </Reveal>
          </div>
          <div className="relative lg:col-span-5">
            <ParallaxImage
              src="/images/lunge-portrait.jpg"
              alt="A client in a deep lunge on the Megaformer beneath the Aura Lagree lettering"
              className="aspect-[3/4] w-full lg:mt-12"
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

      {/* ───────────────────────── EXPLORE ───────────────────────── */}
      <section className="bg-paper text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <div className="mb-14 grid gap-8 md:mb-20 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="02">Explore</SectionLabel>
              <RevealLines className="display mt-10 text-[2.5rem] sm:text-6xl lg:text-[4.6rem]" lines={["Find your", <>way <span className="serif-accent text-umber">in.</span></>]} />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <p className="text-lg leading-relaxed text-ink/65">Everything you need to know before your first class, one page at a time.</p>
            </Reveal>
          </div>
          <HoverIndex items={explore} />
        </div>
      </section>

      {/* ───────────────────────── SOCIAL PROOF ───────────────────────── */}
      <section className="relative bg-bone text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <SectionLabel index="03" className="mb-14">In their words</SectionLabel>
          <Testimonials />
        </div>
      </section>

      {/* ───────────────────────── INSTAGRAM ───────────────────────── */}
      <section className="bg-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-32">
          <div className="mb-12 flex flex-col gap-8 md:mb-16 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="04">From the studio</SectionLabel>
              <p className="display mt-8 text-3xl sm:text-5xl">
                <span className="serif-accent normal-case text-glow">@</span>auralagreestudio
              </p>
            </div>
            <Reveal delay={0.1}>
              <ButtonLink href={studio.instagramUrl} variant="outline">Follow on Instagram</ButtonLink>
            </Reveal>
          </div>
          <InstagramGallery variant="strip" />
        </div>
      </section>

      {/* ───────────────────────── FINAL CTA ───────────────────────── */}
      <CtaBand />
    </PageTransition>
  );
}
