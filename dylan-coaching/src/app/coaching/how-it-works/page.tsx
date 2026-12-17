import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import { photos } from "@/content/site";
import { coachingDifference, genericVsCoached, steps } from "@/content/pages";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Icon } from "@/components/ui/icon";
import { CtaBand } from "@/components/sections/cta-band";
import { ServiceCards } from "@/components/sections/service-cards";

export const metadata: Metadata = {
  title: "How Coaching Works",
  description:
    "Why personalised coaching beats generic plans and restrictive diets, and the four steps from applying to transforming with Dylan, The OG Coach.",
  alternates: { canonical: "/coaching/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-cream pt-32 pb-16 md:pt-40 md:pb-24">
        <div className="container-x">
          <div className="hero-fade" style={{ "--line": 0 } as React.CSSProperties}>
            <Breadcrumb
              items={[
                { label: "Coaching", href: "/coaching" },
                { label: "How it works", href: "/coaching/how-it-works" },
              ]}
              className="text-olive"
            />
          </div>
          <h1 className="font-display text-display-lg mt-10 max-w-5xl">
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-line block" style={{ "--line": 1 } as React.CSSProperties}>
                Four steps.
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-line block" style={{ "--line": 2 } as React.CSSProperties}>
                <span className="font-accent text-olive">One</span> decision.
              </span>
            </span>
          </h1>
          <p className="hero-fade mt-8 max-w-2xl text-lg leading-relaxed text-ink/70" style={{ "--line": 3 } as React.CSSProperties}>
            From your first application to building the body you want — here&apos;s how coaching with Dylan works, and
            why it&apos;s different from another downloaded plan.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="bg-cream pb-24 md:pb-32">
        <div className="container-x">
          <ol className="grid gap-px overflow-hidden rounded-[1.5rem] border border-ink/10 bg-ink/10 md:grid-cols-2 xl:grid-cols-4">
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
                <h2 className="font-display mt-10 text-3xl">{s.title}</h2>
                <p className="mt-4 leading-relaxed text-ink/65">{s.body}</p>
                {i === 0 ? (
                  <TextLink href="/apply" className="mt-6 text-olive" trackLocation="how_it_works_step_apply">
                    Apply now
                  </TextLink>
                ) : null}
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* The coaching difference */}
      <section className="bg-bone py-24 md:py-36">
        <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <SectionHeading
                eyebrow="The coaching difference"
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
              <Reveal as="li" key={f.title} delay={(i % 2) * 120} className={i % 2 === 1 ? "sm:translate-y-12" : ""}>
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

      {/* Programmes */}
      <section className="grain relative bg-ink py-24 text-cream md:py-32">
        <div className="container-x">
          <div className="mb-14 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading eyebrow="Choose your focus" title="Where do you want to start?" className="max-w-3xl [&_.eyebrow]:text-olive-light" />
            <Reveal delay={200}>
              <ButtonLink href="/coaching" variant="outline-light" trackLocation="how_it_works_programmes">
                All coaching
              </ButtonLink>
            </Reveal>
          </div>
          <ServiceCards location="how_it_works_programmes" />
        </div>
      </section>

      <CtaBand
        eyebrow="Step 01"
        title="Take the first step."
        body="It starts with a short application. Tell Dylan where you are now and where you want to be."
        primary={{ label: "Apply for coaching", href: "/apply" }}
        secondary={{ label: "Ask a question", href: "/apply#enquire", track: "enquire" }}
        photo={photos.gymDark}
        location="how_it_works_final_cta"
      />
    </>
  );
}
