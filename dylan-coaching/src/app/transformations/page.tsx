import type { Metadata } from "next";
import { Scale, CalendarCheck, Flame, Target } from "lucide-react";
import { photos } from "@/content/site";
import { transformations } from "@/content/transformations";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { CtaBand } from "@/components/sections/cta-band";
import { BeforeAfter } from "@/components/transformations/before-after";
import { TransformationGallery } from "@/components/transformations/transformation-gallery";
import { PlaceholderFigure } from "@/components/transformations/placeholder-figure";

export const metadata: Metadata = {
  title: "Transformations",
  description:
    "Real work. Real progress. Client transformations from Dylan's body transformation and nutrition coaching — fat loss, muscle building and body recomposition.",
  alternates: { canonical: "/transformations" },
};

const factors = [
  { icon: Target, title: "Starting point", body: "Everyone begins somewhere different — with different bodies, histories and experience." },
  { icon: CalendarCheck, title: "Consistency", body: "The biggest changes come from doing the right things, week after week." },
  { icon: Flame, title: "Commitment", body: "Coaching gives you the plan and the support. The work is still yours to do." },
  { icon: Scale, title: "Circumstances", body: "Health, lifestyle, sleep, stress and time all shape how quickly results come." },
];

export default function TransformationsPage() {
  const featured = transformations[0];
  return (
    <>
      <Hero />

      {/* Featured comparison */}
      <section className="relative bg-ink pb-24 text-cream md:pb-36">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            <Reveal variant="image" className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] sm:aspect-[16/11] lg:col-span-8">
              <BeforeAfter
                before={featured?.before}
                after={featured?.after}
                className="absolute inset-0"
                sizes="(min-width: 1024px) 66vw, 100vw"
                label="Featured transformation: before and after"
              />
            </Reveal>
            <div className="lg:col-span-4">
              <Reveal>
                <p className="eyebrow text-olive-light">Featured transformation</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="font-display mt-6 text-display-sm">Drag to compare.</h2>
              </Reveal>
              <Reveal delay={140}>
                <p className="mt-5 leading-relaxed text-cream/65">
                  Interactive before-and-after comparisons let visitors see the change for themselves. Use the handle — or
                  your arrow keys — to reveal the progress.
                </p>
              </Reveal>
              <Reveal delay={200}>
                <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-cream/10 bg-cream/10 text-sm">
                  {[
                    ["Client", "To be confirmed"],
                    ["Goal", featured?.goal ?? "—"],
                    ["Timeframe", featured?.duration ?? "To be confirmed"],
                    ["Coaching", featured?.programme ?? "To be confirmed"],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-ink p-4">
                      <dt className="eyebrow text-cream/40">{k}</dt>
                      <dd className="mt-2 text-cream/85">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
              <Reveal delay={260}>
                <p className="mt-6 border-l border-olive-light/40 pl-4 text-xs leading-relaxed text-cream/45">
                  Sample layout shown with placeholder artwork. No client results are displayed until genuine photos and
                  details have been supplied and approved.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="grain relative bg-coal py-24 text-cream md:py-36">
        <div className="container-x">
          <div className="mb-14 grid gap-8 lg:grid-cols-12">
            <SectionHeading
              eyebrow="Client gallery"
              title={
                <>
                  Progress, <span className="font-accent text-olive-light">documented.</span>
                </>
              }
              className="lg:col-span-7 [&_.eyebrow]:text-olive-light"
            />
            <Reveal delay={160} className="lg:col-span-4 lg:col-start-9 lg:self-end">
              <p className="leading-relaxed text-cream/60">
                Each profile can show before-and-after photos, the client&apos;s goal and timeframe, verified results and
                their story in their own words.
              </p>
            </Reveal>
          </div>
          <TransformationGallery />
        </div>
      </section>

      {/* Every transformation is different */}
      <section className="bg-cream py-24 md:py-36">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Honest expectations"
              title={
                <>
                  Every transformation is <span className="font-accent text-olive">different.</span>
                </>
              }
              lead="There are no guarantees in coaching — and anyone who promises one isn't being straight with you. Results depend on individual circumstances, consistency and commitment."
              className="[&_.eyebrow]:text-olive"
            />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {factors.map((f, i) => (
              <Reveal as="li" key={f.title} delay={i * 90}>
                <div className="h-full rounded-[1.25rem] border border-ink/10 bg-paper p-7">
                  <f.icon className="size-6 text-olive" strokeWidth={1.5} aria-hidden />
                  <h3 className="font-display mt-8 text-2xl">{f.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/65">{f.body}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        eyebrow="Start today"
        title="Your transformation could be next."
        body="Every transformation starts with one step. Yours is a short application."
        primary={{ label: "Start your application", href: "/apply", track: "start_application" }}
        photo={photos.barbellGrip}
        location="transformations_final_cta"
      />
    </>
  );
}

function Hero() {
  return (
    <section className="grain relative isolate overflow-hidden bg-ink pt-36 pb-20 text-cream md:pt-48 md:pb-28">
      {/* Background wall of placeholder frames */}
      <div aria-hidden className="absolute inset-0 -z-10 grid grid-cols-4 gap-3 p-3 opacity-50 md:grid-cols-8">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="relative aspect-[3/4] overflow-hidden rounded-xl">
            <PlaceholderFigure stage={i % 2 ? "after" : "before"} showCaption={false} />
          </div>
        ))}
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/40 via-ink/75 to-ink" />

      <div className="container-x text-center">
        <p className="hero-fade eyebrow text-olive-light">Transformations</p>
        <h1 className="font-display text-display-xl mt-8">
          <span className="block overflow-hidden pb-[0.04em]">
            <span className="hero-line block" style={{ "--line": 1 } as React.CSSProperties}>
              Real work.
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.04em]">
            <span className="hero-line block text-olive-light" style={{ "--line": 2 } as React.CSSProperties}>
              Real progress.
            </span>
          </span>
        </h1>
        <p
          className="hero-fade font-accent mx-auto mt-10 max-w-2xl text-[clamp(1.5rem,2.6vw,2.2rem)] leading-snug text-cream/80"
          style={{ "--line": 3 } as React.CSSProperties}
        >
          Every transformation starts with a decision to do something differently.
        </p>
      </div>
    </section>
  );
}
