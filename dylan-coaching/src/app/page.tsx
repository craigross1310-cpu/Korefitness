import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { brand, photos, social } from "@/content/site";
import { howItWorksLink } from "@/content/services";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Parallax } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Marquee } from "@/components/ui/marquee";
import { InstagramIcon } from "@/components/ui/instagram-icon";
import { CtaBand } from "@/components/sections/cta-band";
import { ServiceCards } from "@/components/sections/service-cards";

export const metadata: Metadata = {
  title: { absolute: `${brand.fullName} | Body Transformation & Nutrition Coaching` },
  alternates: { canonical: "/" },
};

/**
 * The home page is kept short on purpose: a hero, a one-line introduction and
 * a hub that branches off to the detailed sub pages.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="bg-olive-deep text-cream/90">
        <Marquee items={[...brand.mantra, "Build the body.", "Change the standard."]} />
      </div>
      <Intro />
      <Explore />
      <CtaBand
        eyebrow="Apply for coaching"
        title={
          <>
            Your next chapter <br className="hidden md:block" />
            starts here.
          </>
        }
        body="Tell Dylan where you are now and where you want to be. The application takes a few minutes."
        primary={{ label: "Apply for coaching", href: "/apply" }}
        secondary={{ label: "Ask a question", href: "/apply#enquire", track: "enquire" }}
        photo={photos.gymDark}
        location="home_final_cta"
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */

function Hero() {
  return (
    <section className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-cream">
      <Parallax strength={14} className="-z-20">
        <Photo photo={photos.homeHero} sizes="100vw" grade="mono-bright" priority />
      </Parallax>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/45 to-ink/20" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/75 via-ink/15 to-transparent" />

      <div className="container-x flex flex-1 flex-col justify-end pt-32 pb-10 md:pb-14">
        <p className="hero-fade eyebrow mb-8 flex items-center gap-3 text-cream/75" style={{ "--line": 0 } as React.CSSProperties}>
          <span className="size-1.5 rounded-full bg-olive-light" aria-hidden />
          <span>{brand.role}</span>
        </p>

        <h1 className="font-display text-display-xl">
          <span className="block overflow-hidden pb-[0.04em]">
            <span className="hero-line block" style={{ "--line": 1 } as React.CSSProperties}>
              Build the body.
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.04em]">
            <span className="hero-line block text-olive-light" style={{ "--line": 2 } as React.CSSProperties}>
              Change the standard.
            </span>
          </span>
        </h1>

        <div className="hero-fade mt-10 grid gap-10 border-t border-cream/15 pt-8 md:mt-14 lg:grid-cols-12" style={{ "--line": 3 } as React.CSSProperties}>
          <p className="max-w-xl text-lg leading-relaxed text-cream/75 lg:col-span-5">
            Body transformation and nutrition coaching for men and women who want to lose fat, build muscle and finally
            see real results — with a plan built around them.
          </p>
          <div className="flex flex-col gap-6 lg:col-span-7 lg:items-end">
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/apply" size="lg" track="start_transformation" trackLocation="home_hero">
                Start your transformation
              </ButtonLink>
              <ButtonLink href="/coaching" size="lg" variant="outline-light" track="explore_coaching" trackLocation="home_hero">
                Explore coaching
              </ButtonLink>
            </div>
            <a
              href={social.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="home_hero"
              className="group inline-flex items-center gap-3 text-sm text-cream/65 hover:text-cream"
            >
              <span className="relative size-8 overflow-hidden rounded-full ring-1 ring-cream/25">
                <Image src={brand.avatar.src} alt="" fill sizes="32px" className="object-cover" />
              </span>
              <InstagramIcon className="size-4" />
              <span className="link-underline">{social.instagram.handle}</span>
              <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
            </a>
          </div>
        </div>
      </div>

      <a
        href="#start"
        aria-label="Scroll down"
        className="absolute bottom-10 left-1/2 hidden -translate-x-1/2 text-cream/45 transition-colors hover:text-cream xl:block"
      >
        <ArrowDown className="size-5 animate-bounce motion-reduce:animate-none" aria-hidden />
      </a>
    </section>
  );
}

function Intro() {
  return (
    <section id="start" className="bg-cream py-20 md:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-10">
        <Reveal className="lg:col-span-8">
          <p className="text-[clamp(1.75rem,3.4vw,3.1rem)] leading-[1.12] font-medium tracking-tight text-balance">
            I&apos;m Dylan — a body transformation and nutrition coach. I help men and women{" "}
            <span className="font-accent text-olive">lose fat, build muscle</span> and transform their body, without
            extremes and without guesswork.
          </p>
        </Reveal>
        <Reveal delay={150} className="lg:col-span-4 lg:justify-self-end">
          <Link
            href="/about"
            data-track="about"
            data-track-location="home_intro"
            className="group flex items-center gap-4 rounded-full border border-ink/10 bg-paper p-2 pr-6 transition-colors hover:border-ink/30"
          >
            <span className="relative size-14 shrink-0 overflow-hidden rounded-full">
              <Image src={brand.avatar.src} alt={brand.avatar.alt} fill sizes="56px" className="object-cover" />
            </span>
            <span>
              <span className="font-display block text-2xl leading-none">Meet Dylan</span>
              <span className="text-sm text-ink/55">His story and coaching style</span>
            </span>
            <ArrowUpRight className="ml-2 size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

const branches = [
  {
    href: howItWorksLink.href,
    eyebrow: "The process",
    title: howItWorksLink.title,
    body: howItWorksLink.short,
    track: "how_it_works",
  },
  {
    href: "/transformations",
    eyebrow: "Results",
    title: "Transformations",
    body: "Real work, real progress. See how clients change with coaching.",
    track: "view_transformations",
  },
  {
    href: "/coaching",
    eyebrow: "The coaching",
    title: "Coaching options",
    body: "1-1 personal training or online coaching, what's involved and who it's for.",
    track: "explore_coaching",
  },
];

function Explore() {
  return (
    <section className="grain relative bg-ink py-24 text-cream md:py-32">
      <div className="container-x">
        <SectionHeading
          eyebrow="Explore"
          title={
            <>
              Where do you want to <span className="font-accent text-olive-light">start?</span>
            </>
          }
          className="max-w-3xl [&_.eyebrow]:text-olive-light"
        />

        <ServiceCards location="home_services" className="mt-14 md:mt-16" />

        <ul className="mt-5 grid gap-5 md:mt-20 md:grid-cols-3">
          {branches.map((b, i) => (
            <Reveal as="li" key={b.href} delay={i * 100}>
              <Link
                href={b.href}
                data-track={b.track}
                data-track-location="home_explore"
                className="group flex h-full flex-col justify-between gap-10 rounded-[1.5rem] border border-cream/10 bg-graphite/50 p-7 transition-colors duration-500 hover:border-cream/30 hover:bg-graphite md:p-8"
              >
                <div className="flex items-start justify-between gap-6">
                  <span className="eyebrow text-olive-light">{b.eyebrow}</span>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-cream/20 transition-all duration-500 ease-out-expo group-hover:rotate-45 group-hover:border-olive-light group-hover:bg-olive-light group-hover:text-ink">
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-3xl">{b.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-cream/60">{b.body}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
