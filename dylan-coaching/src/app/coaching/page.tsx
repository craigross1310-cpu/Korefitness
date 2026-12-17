import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { photos } from "@/content/site";
import { coachingOptions, experience } from "@/content/pages";
import { howItWorksLink } from "@/content/services";
import { ServiceCards } from "@/components/sections/service-cards";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Parallax } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow, SectionHeading } from "@/components/ui/section-heading";
import { WhoFor } from "@/components/sections/who-for";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata: Metadata = {
  title: "Coaching",
  description:
    "Body transformation and nutrition coaching built around your goals, lifestyle and starting point. Fat loss, muscle building, structured training and accountability — 1-1 or online.",
  alternates: { canonical: "/coaching" },
};

const chapters = [
  { id: "programmes", label: "Programmes" },
  { id: experience.id, label: "The experience" },
  { id: "who-for", label: "Who it's for" },
];

export default function CoachingPage() {
  return (
    <>
      <Hero />
      <ChapterIndex />
      <Programmes />
      <Experience />
      <section id="who-for" className="grain relative bg-ink py-24 text-cream md:py-36">
        <div className="container-x">
          <div className="mb-16 grid gap-8 lg:grid-cols-12">
            <SectionHeading
              eyebrow="Chapter 03"
              title={
                <>
                  Who is coaching <span className="font-accent text-olive-light">for?</span>
                </>
              }
              className="lg:col-span-7 [&_.eyebrow]:text-olive-light"
            />
            <Reveal delay={160} className="lg:col-span-4 lg:col-start-9 lg:self-end">
              <p className="leading-relaxed text-cream/65">
                Coaching works best for people who are ready to commit. If any of these sound familiar, you&apos;re in the
                right place.
              </p>
            </Reveal>
          </div>
          <WhoFor />
        </div>
      </section>
      <CtaBand
        tone="olive"
        eyebrow="Your move"
        title="Ready to put yourself first?"
        body="Apply for 1-1 personal training, or send an enquiry about online coaching. Both go straight to Dylan."
        primary={{ label: "Apply for coaching", href: "/apply#apply-1-1" }}
        secondary={{ label: "Enquire about online coaching", href: "/apply#enquire", track: "enquire" }}
        location="coaching_final_cta"
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-cream pt-32 md:pt-40">
      <div className="container-x grid gap-12 pb-16 lg:grid-cols-12 lg:gap-10 lg:pb-24">
        <div className="flex flex-col justify-end lg:col-span-7">
          <p className="hero-fade eyebrow mb-8 text-olive">Coaching</p>
          <h1 className="font-display text-display-lg">
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-line block" style={{ "--line": 1 } as React.CSSProperties}>
                Coaching built
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-line block" style={{ "--line": 2 } as React.CSSProperties}>
                around <span className="font-accent text-olive">you.</span>
              </span>
            </span>
          </h1>
          <div className="hero-fade mt-10 grid gap-8 sm:grid-cols-2" style={{ "--line": 3 } as React.CSSProperties}>
            <p className="text-lg leading-relaxed text-ink/75">
              Your goals are different. Your lifestyle is different. Your starting point is different. So why would you
              follow the same plan as everyone else?
            </p>
            <p className="leading-relaxed text-ink/60">
              Dylan&apos;s coaching combines structured training, tailored nutrition and genuine accountability — built
              around the person, not a template.
            </p>
          </div>
          <div className="hero-fade mt-10 flex flex-wrap gap-3" style={{ "--line": 4 } as React.CSSProperties}>
            <ButtonLink href="/apply" variant="dark" size="lg" track="apply_for_coaching" trackLocation="coaching_hero">
              Apply for coaching
            </ButtonLink>
            <ButtonLink href="#who-for" variant="outline-dark" size="lg" trackLocation="coaching_hero">
              Is it for me?
            </ButtonLink>
          </div>
        </div>
        <div className="hero-fade relative lg:col-span-5" style={{ "--line": 2 } as React.CSSProperties}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-ink lg:aspect-auto lg:h-full lg:min-h-[36rem]">
            <Parallax strength={14}>
              <Photo photo={photos.coachingHero} sizes="(min-width: 1024px) 40vw, 100vw" grade="mono" priority />
            </Parallax>
            <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2">
              {["Your goals", "Your lifestyle", "Your starting point"].map((t) => (
                <span key={t} className="rounded-full bg-cream/90 px-3.5 py-2 text-[0.62rem] font-semibold tracking-[0.18em] text-ink uppercase backdrop-blur">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChapterIndex() {
  return (
    <nav aria-label="On this page" className="sticky top-16 z-30 border-y border-ink/10 bg-cream/90 backdrop-blur-xl md:top-[4.5rem]">
      <div className="container-x flex items-center gap-6 overflow-x-auto py-3 [scrollbar-width:none]">
        <span className="eyebrow hidden shrink-0 text-ink/40 md:block">On this page</span>
        <ul className="flex shrink-0 gap-1">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                className="group flex items-center gap-2 rounded-full px-3.5 py-2 text-[0.68rem] font-semibold tracking-[0.16em] whitespace-nowrap text-ink/60 uppercase transition-colors hover:bg-ink hover:text-cream"
              >
                <span className="tabular-nums opacity-50">0{i + 1}</span>
                {c.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function Programmes() {
  return (
    <section id="programmes" className="grain relative bg-ink py-24 text-cream md:py-32">
      <div className="container-x">
        <div className="mb-14 grid gap-8 lg:grid-cols-12">
          <SectionHeading
            eyebrow="Chapter 01"
            title={
              <>
                Choose your <span className="font-accent text-olive-light">focus.</span>
              </>
            }
            lead="Every plan combines training, nutrition and accountability. Start with the goal that matters most to you."
            className="lg:col-span-7 [&_.eyebrow]:text-olive-light"
          />
          <Reveal delay={160} className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <Link
              href={howItWorksLink.href}
              data-track="how_it_works"
              data-track-location="coaching_programmes"
              className="group flex items-center justify-between gap-6 rounded-[1.25rem] border border-cream/15 p-6 transition-colors hover:border-cream/40"
            >
              <span>
                <span className="eyebrow text-olive-light">New to coaching?</span>
                <span className="font-display mt-2 block text-2xl">{howItWorksLink.title}</span>
              </span>
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-cream/25 transition-all duration-500 group-hover:rotate-45 group-hover:bg-olive-light group-hover:text-ink">
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </Link>
          </Reveal>
        </div>
        <ServiceCards location="coaching_programmes" />
      </div>
    </section>
  );
}

function Experience() {
  const s = experience;
  return (
    <section id={s.id} className="bg-cream py-24 md:py-36">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-12">
          <SectionHeading
            eyebrow={s.eyebrow}
            title={
              <>
                The coaching <br className="hidden sm:block" />
                <span className="font-accent text-olive">experience</span>
              </>
            }
            lead={s.lead}
            className="lg:col-span-7 [&_.eyebrow]:text-olive"
          />
          <Reveal delay={200} className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem]">
              <Photo photo={photos.coachingSession} sizes="(min-width: 1024px) 30vw, 100vw" grade="warm" />
            </div>
          </Reveal>
        </div>

        <ol className="mt-16 grid gap-px overflow-hidden rounded-[1.5rem] border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
          {s.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={(i % 3) * 90} className="group bg-cream p-8 transition-colors duration-500 hover:bg-ink hover:text-cream md:p-10">
              <span className="eyebrow text-olive tabular-nums transition-colors group-hover:text-olive-light">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display mt-8 text-[1.9rem] leading-none">{item.title}</h3>
              <p className="mt-4 leading-relaxed text-ink/65 transition-colors group-hover:text-cream/65">{item.body}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal>
          <p className="mt-6 text-sm text-ink/50">{s.note}</p>
        </Reveal>

        {/* Two ways to work together */}
        <div className="mt-24">
          <Reveal>
            <Eyebrow className="mb-8 text-olive">Two ways to work with Dylan</Eyebrow>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-2">
            {coachingOptions.map((o, i) => (
              <Reveal key={o.title} delay={i * 120}>
                <Link
                  href={o.href}
                  data-track={o.formKey === "personalTraining" ? "apply_1to1" : "enquire_online"}
                  data-track-location="coaching_options"
                  className={
                    i === 0
                      ? "group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] bg-ink p-8 text-cream md:p-12"
                      : "group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-ink/15 bg-paper p-8 md:p-12"
                  }
                >
                  <div className="flex items-start justify-between gap-6">
                    <span className={i === 0 ? "eyebrow text-olive-light" : "eyebrow text-olive"}>Option 0{i + 1}</span>
                    <span
                      className={
                        i === 0
                          ? "grid size-12 place-items-center rounded-full border border-cream/20 transition-all duration-500 group-hover:rotate-45 group-hover:bg-olive-light group-hover:text-ink"
                          : "grid size-12 place-items-center rounded-full border border-ink/15 transition-all duration-500 group-hover:rotate-45 group-hover:bg-ink group-hover:text-cream"
                      }
                    >
                      <ArrowUpRight className="size-5" aria-hidden />
                    </span>
                  </div>
                  <div className="mt-16">
                    <h3 className="font-display text-display-sm">{o.title}</h3>
                    <p className={i === 0 ? "mt-4 max-w-md leading-relaxed text-cream/65" : "mt-4 max-w-md leading-relaxed text-ink/65"}>{o.body}</p>
                    <span className="mt-8 inline-flex items-center gap-2 text-[0.72rem] font-semibold tracking-[0.18em] uppercase">
                      <span className="link-underline pb-0.5">{o.cta}</span>
                      <ArrowRight className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <p className="mt-6 text-sm text-ink/50">
              Questions about pricing or availability? <TextLink href="/apply#enquire" className="text-olive">Send an enquiry</TextLink>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
