import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { getService, howItWorksLink, services } from "@/content/services";
import { ButtonLink } from "@/components/ui/button";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Photo } from "@/components/ui/photo";
import { Parallax } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { CtaBand } from "@/components/sections/cta-band";
import { ServiceCards } from "@/components/sections/service-cards";

/** Only the services listed in src/content/services.ts exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/coaching/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return {
    title: service.seo.title,
    description: service.seo.description,
    alternates: { canonical: `/coaching/${service.slug}` },
  };
}

export default async function ServicePage({ params }: PageProps<"/coaching/[slug]">) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();

  return (
    <>
      {/* Hero */}
      <section className="grain relative isolate overflow-hidden bg-ink text-cream">
        <div className="container-x grid gap-12 pt-28 pb-16 lg:min-h-[92svh] lg:grid-cols-12 lg:items-end lg:gap-10 lg:pt-36 lg:pb-20">
          <div className="lg:col-span-7">
            <div className="hero-fade" style={{ "--line": 0 } as React.CSSProperties}>
              <Breadcrumb items={[{ label: "Coaching", href: "/coaching" }, { label: s.label, href: `/coaching/${s.slug}` }]} className="text-olive-light" />
            </div>
            <p className="hero-fade eyebrow mt-10 text-cream/50" style={{ "--line": 1 } as React.CSSProperties}>
              {s.number} — {s.title}
            </p>
            <h1 className="font-display text-display-lg mt-6">
              <span className="block overflow-hidden pb-[0.04em]">
                <span className="hero-line block" style={{ "--line": 1 } as React.CSSProperties}>
                  {s.headline[0]}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.04em]">
                <span className="hero-line block text-olive-light" style={{ "--line": 2 } as React.CSSProperties}>
                  {s.headline[1]}
                </span>
              </span>
            </h1>
            <p className="hero-fade mt-8 max-w-xl text-lg leading-relaxed text-cream/70" style={{ "--line": 3 } as React.CSSProperties}>
              {s.intro}
            </p>
            <div className="hero-fade mt-10 flex flex-wrap gap-3" style={{ "--line": 4 } as React.CSSProperties}>
              <ButtonLink href="/apply" size="lg" track="apply_for_coaching" trackLocation={`service_${s.slug}_hero`}>
                Apply for coaching
              </ButtonLink>
              <ButtonLink href="/coaching" size="lg" variant="outline-light" trackLocation={`service_${s.slug}_hero`}>
                All coaching
              </ButtonLink>
            </div>
          </div>
          <div className="hero-fade lg:col-span-5" style={{ "--line": 2 } as React.CSSProperties}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-graphite">
              <Parallax strength={12}>
                <Photo
                  photo={s.heroPhoto}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  grade={s.slug === "nutrition" ? "muted" : "mono"}
                  priority
                />
              </Parallax>
            </div>
          </div>
        </div>
      </section>

      {/* Is this for you? */}
      <section className="bg-cream py-24 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
          <SectionHeading
            eyebrow="Is this for you?"
            title={
              <>
                This is for you <span className="font-accent text-olive">if…</span>
              </>
            }
            className="lg:col-span-5 [&_.eyebrow]:text-olive"
          />
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {s.forYouIf.map((line, i) => (
              <Reveal as="li" key={line} delay={i * 80}>
                <div className="flex h-full gap-4 rounded-[1.25rem] border border-ink/10 bg-paper p-6">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-olive text-cream">
                    <Check className="size-4" aria-hidden />
                  </span>
                  <p className="leading-relaxed text-ink/80">{line}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Focus areas */}
      <section className="grain relative bg-ink py-24 text-cream md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SectionHeading eyebrow="The focus" title={s.focusTitle} className="[&_.eyebrow]:text-olive-light" />
            </div>
          </div>
          <ol className="border-t border-cream/10 lg:col-span-8">
            {s.focus.map((f, i) => (
              <Reveal as="li" key={f.title} delay={i * 70} className="border-b border-cream/10">
                <div className="group grid gap-2 py-7 transition-[padding] duration-500 ease-out-expo hover:pl-3 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                  <span className="eyebrow text-cream/35 tabular-nums transition-colors group-hover:text-olive-light sm:col-span-1">
                    0{i + 1}
                  </span>
                  <h3 className="font-display text-3xl sm:col-span-5">{f.title}</h3>
                  <p className="leading-relaxed text-cream/60 sm:col-span-6">{f.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Approach */}
      <section className="bg-bone py-24 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          <Reveal variant="image" className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] lg:col-span-6">
            <Photo photo={s.approach.photo} sizes="(min-width: 1024px) 50vw, 100vw" grade={s.slug === "nutrition" ? "muted" : "mono"} />
          </Reveal>
          <div className="lg:col-span-6">
            <SectionHeading eyebrow="The approach" title={s.approach.title} className="[&_.eyebrow]:text-olive" />
            <div className="mt-8 space-y-5">
              {s.approach.body.map((p, i) => (
                <Reveal key={i} delay={120 + i * 80}>
                  <p className="text-lg leading-relaxed text-ink/70">{p}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={300} className="mt-10">
              <Link
                href={howItWorksLink.href}
                data-track="how_it_works"
                data-track-location={`service_${s.slug}_approach`}
                className="group flex items-center justify-between gap-6 rounded-[1.25rem] bg-ink p-6 text-cream"
              >
                <span>
                  <span className="eyebrow text-olive-light">Next</span>
                  <span className="font-display mt-2 block text-2xl">{howItWorksLink.title}</span>
                </span>
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-cream/25 transition-all duration-500 group-hover:rotate-45 group-hover:bg-olive-light group-hover:text-ink">
                  <ArrowUpRight className="size-4" aria-hidden />
                </span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Other programmes */}
      <section className="bg-cream pb-24 md:pb-32">
        <div className="container-x border-t border-ink/10 pt-20">
          <SectionHeading eyebrow="Explore more" title="Other ways Dylan can help" className="mb-12 [&_.eyebrow]:text-olive" />
          <ServiceCards exclude={s.slug} staggered={false} location={`service_${s.slug}_related`} className="[&_a]:aspect-[16/11]" />
        </div>
      </section>

      <CtaBand
        eyebrow="Take the first step"
        title={s.ctaTitle}
        body="Tell Dylan about your goals. The application takes a few minutes and goes straight to him."
        primary={{ label: "Apply for coaching", href: "/apply" }}
        secondary={{ label: "Ask a question", href: "/apply#enquire", track: "enquire" }}
        photo={s.photo}
        location={`service_${s.slug}_final_cta`}
      />
    </>
  );
}

