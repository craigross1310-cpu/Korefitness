import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, X, Check } from "lucide-react";
import { brand, photos, social } from "@/content/site";
import { coachingDifference, genericVsCoached, services, steps } from "@/content/pages";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Parallax } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow, SectionHeading } from "@/components/ui/section-heading";
import { Marquee } from "@/components/ui/marquee";
import { Icon } from "@/components/ui/icon";
import { InstagramIcon } from "@/components/ui/instagram-icon";
import { CtaBand } from "@/components/sections/cta-band";
import { BeforeAfter } from "@/components/transformations/before-after";
import { PlaceholderFigure } from "@/components/transformations/placeholder-figure";

export const metadata: Metadata = {
  title: { absolute: `${brand.fullName} | Body Transformation & Nutrition Coaching` },
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="bg-olive-deep text-cream/90">
        <Marquee items={[...brand.mantra, "Build the body.", "Change the standard."]} />
      </div>
      <Intro />
      <Services />
      <Difference />
      <TransformationPreview />
      <HowItWorks />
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
        href="#intro"
        aria-label="Scroll to introduction"
        className="absolute bottom-10 left-1/2 hidden -translate-x-1/2 text-cream/45 transition-colors hover:text-cream xl:block"
      >
        <ArrowDown className="size-5 animate-bounce motion-reduce:animate-none" aria-hidden />
      </a>
    </section>
  );
}

function Intro() {
  return (
    <section id="intro" className="bg-cream py-24 md:py-36">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7 lg:pr-8">
          <Reveal>
            <Eyebrow index="01" className="mb-10 text-olive">
              Introduction
            </Eyebrow>
          </Reveal>
          <Reveal delay={80}>
            <p className="text-[clamp(1.75rem,3.4vw,3.1rem)] leading-[1.12] font-medium tracking-tight text-balance">
              I&apos;m Dylan — a body transformation and nutrition coach. I help men and women{" "}
              <span className="font-accent text-olive">lose fat, build muscle</span> and transform their body, without
              extremes and without guesswork.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            <Reveal delay={160}>
              <p className="leading-relaxed text-ink/70">
                Coaching is about more than a training plan. It&apos;s building a better physique, understanding your
                nutrition and developing the consistency that makes results last.
              </p>
            </Reveal>
            <Reveal delay={220}>
              <p className="leading-relaxed text-ink/70">
                Every client gets a plan built around their goals, their lifestyle and their starting point — and the
                support to follow it when motivation runs out.
              </p>
            </Reveal>
          </div>
          <Reveal delay={260} className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-ink/10 pt-8">
            <div className="flex items-center gap-4">
              <span className="relative size-14 overflow-hidden rounded-full">
                <Image src={brand.avatar.src} alt={brand.avatar.alt} fill sizes="56px" className="object-cover" />
              </span>
              <span>
                <span className="font-display block text-2xl leading-none">Dylan</span>
                <span className="text-sm text-ink/55">{brand.role}</span>
              </span>
            </div>
            <TextLink href="/about" trackLocation="home_intro">
              More about Dylan
            </TextLink>
          </Reveal>
        </div>

        <div className="relative lg:col-span-5">
          <Reveal variant="image" className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-bone">
            <Photo photo={photos.intro} sizes="(min-width: 1024px) 40vw, 100vw" grade="warm" />
          </Reveal>
          <Reveal
            delay={300}
            className="absolute -bottom-8 left-4 max-w-[16rem] rounded-2xl bg-ink p-6 text-cream shadow-2xl sm:-left-8"
          >
            <p className="font-display text-2xl leading-[1.05]">
              No extremes.
              <br />
              No guesswork.
            </p>
            <p className="mt-3 text-sm text-cream/60">Real coaching. Real results.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="grain relative bg-ink py-24 text-cream md:py-36">
      <div className="container-x">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="What Dylan helps you achieve"
            index="02"
            title={
              <>
                Three ways to <span className="font-accent text-olive-light">change</span> your body.
              </>
            }
            className="max-w-3xl [&_.eyebrow]:text-olive-light"
          />
          <Reveal delay={200} className="max-w-sm">
            <p className="leading-relaxed text-cream/65">
              Whatever your starting point, coaching is built around one goal: a stronger, leaner, more confident you.
            </p>
            <TextLink href="/coaching" className="mt-6 text-cream" trackLocation="home_services">
              View all coaching
            </TextLink>
          </Reveal>
        </div>

        <ul className="mt-16 grid gap-5 md:mt-20 md:grid-cols-3">
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={i * 120} className={i === 1 ? "md:mt-16" : i === 2 ? "md:mt-8" : ""}>
              <Link
                href={s.href}
                data-track="service_card"
                data-track-location={`home_services_${s.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-graphite"
              >
                <Photo
                  photo={s.photo}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  grade={s.slug === "nutrition" ? "muted" : "mono"}
                  imgClassName="transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.06]"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent transition-opacity duration-700 group-hover:opacity-80" />
                <div className="absolute inset-x-0 top-0 flex items-start justify-between p-6">
                  <span className="font-display text-5xl text-cream/25">{s.number}</span>
                  <span className="grid size-11 place-items-center rounded-full border border-cream/25 transition-all duration-500 ease-out-expo group-hover:rotate-45 group-hover:border-olive-light group-hover:bg-olive-light group-hover:text-ink">
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
                  <h3 className="font-display text-[clamp(1.8rem,2.6vw,2.4rem)] leading-[0.95]">{s.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-cream/70">{s.short}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Difference() {
  return (
    <section className="bg-bone py-24 md:py-36">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionHeading
              eyebrow="The coaching difference"
              index="03"
              title={
                <>
                  Not another <span className="font-accent text-olive">generic</span> plan.
                </>
              }
              lead="Downloaded programmes and restrictive diets ignore the things that matter most — your body, your schedule, your history and your life. Personalised coaching starts with you."
              className="[&_.eyebrow]:text-olive"
            />
            <Reveal delay={240} className="mt-12 overflow-hidden rounded-2xl border border-ink/10 bg-paper text-sm">
              <div className="grid grid-cols-2 border-b border-ink/10">
                <p className="eyebrow p-4 text-ink/45">Generic plans</p>
                <p className="eyebrow border-l border-ink/10 bg-ink p-4 text-cream">Coaching with Dylan</p>
              </div>
              {genericVsCoached.generic.map((g, i) => (
                <div key={g} className="grid grid-cols-2 border-b border-ink/10 last:border-b-0">
                  <p className="flex gap-2 p-4 text-ink/50">
                    <X className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {g}
                  </p>
                  <p className="flex gap-2 border-l border-ink/10 p-4 font-medium">
                    <Check className="mt-0.5 size-4 shrink-0 text-olive" aria-hidden />
                    {genericVsCoached.coached[i]}
                  </p>
                </div>
              ))}
            </Reveal>
          </div>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {coachingDifference.map((f, i) => (
            <Reveal
              as="li"
              key={f.title}
              delay={(i % 2) * 120}
              className={i % 2 === 1 ? "sm:translate-y-12" : ""}
            >
              <div className="group flex h-full flex-col rounded-[1.5rem] bg-cream p-8 transition-[background-color,color,transform] duration-500 ease-out-expo hover:-translate-y-1 hover:bg-ink hover:text-cream md:p-10">
                <div className="flex items-center justify-between">
                  <span className="grid size-14 place-items-center rounded-full bg-olive text-cream transition-colors duration-500 group-hover:bg-olive-light group-hover:text-ink">
                    <Icon name={f.icon} className="size-6" />
                  </span>
                  <span className="font-display text-4xl text-ink/10 transition-colors duration-500 group-hover:text-cream/15">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="font-display mt-16 text-3xl md:mt-24">{f.title}</h3>
                <p className="mt-4 leading-relaxed text-ink/65 transition-colors duration-500 group-hover:text-cream/70">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function TransformationPreview() {
  return (
    <section className="grain relative overflow-hidden bg-coal py-24 text-cream md:py-36">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5 lg:pt-10">
            <SectionHeading
              eyebrow="Transformations"
              index="04"
              title={
                <>
                  Real work. <br />
                  <span className="text-olive-light">Real progress.</span>
                </>
              }
              lead="Every transformation starts with a decision to do something differently. Drag the slider to compare."
              className="[&_.eyebrow]:text-olive-light"
            />
            <Reveal delay={240} className="mt-10 flex flex-wrap items-center gap-6">
              <ButtonLink href="/transformations" variant="light" track="view_transformations" trackLocation="home_transformations">
                View transformations
              </ButtonLink>
            </Reveal>
            <Reveal delay={300}>
              <p className="mt-10 max-w-sm border-l border-olive-light/40 pl-4 text-xs leading-relaxed text-cream/45">
                Sample layout. Dylan&apos;s client transformations will appear here once photos are supplied and approved
                by each client.
              </p>
            </Reveal>
          </div>

          <div className="grid gap-5 sm:grid-cols-5 lg:col-span-7">
            <Reveal variant="image" className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] sm:col-span-3">
              <BeforeAfter className="absolute inset-0" label="Sample before and after comparison" />
            </Reveal>
            <div className="hidden flex-col gap-5 sm:col-span-2 sm:flex">
              {[0, 1].map((i) => (
                <Reveal key={i} variant="image" delay={150 + i * 150} className="relative flex-1 overflow-hidden rounded-[1.5rem]">
                  <div className="absolute inset-0 grid grid-cols-2 gap-px bg-cream/10">
                    <div className="relative">
                      <PlaceholderFigure stage="before" showCaption={false} />
                    </div>
                    <div className="relative">
                      <PlaceholderFigure stage="after" showCaption={false} />
                    </div>
                  </div>
                  <span className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-[0.56rem] font-semibold tracking-[0.2em] text-cream/75 uppercase">
                    Sample
                  </span>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="bg-cream py-24 md:py-36">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="How it works"
            index="05"
            title={
              <>
                Four steps. <span className="font-accent text-olive">One</span> decision.
              </>
            }
            className="max-w-3xl [&_.eyebrow]:text-olive"
          />
          <Reveal delay={200}>
            <ButtonLink href="/apply" variant="dark" track="take_first_step" trackLocation="home_how_it_works">
              Take the first step
            </ButtonLink>
          </Reveal>
        </div>

        <ol className="relative mt-16 grid gap-px overflow-hidden rounded-[1.5rem] border border-ink/10 bg-ink/10 md:mt-20 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.number} delay={i * 110} className="group relative bg-cream p-8 transition-colors duration-500 hover:bg-paper md:p-10">
              <div className="flex items-center gap-4">
                <span className="font-display text-7xl leading-none text-ink/10 transition-colors duration-500 group-hover:text-olive md:text-8xl">
                  {s.number}
                </span>
                <span aria-hidden className="h-px flex-1 bg-ink/10">
                  <span className="block h-px w-0 bg-olive transition-[width] duration-700 ease-out-expo group-hover:w-full" />
                </span>
              </div>
              <h3 className="font-display mt-10 text-3xl">{s.title}</h3>
              <p className="mt-4 leading-relaxed text-ink/65">{s.body}</p>
              {i === 0 ? (
                <TextLink href="/apply" className="mt-6 text-olive" trackLocation="home_step_apply">
                  Apply now
                </TextLink>
              ) : null}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
