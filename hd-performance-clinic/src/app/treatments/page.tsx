import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Clock, Plus, Quote } from "lucide-react";
import { focusAreas, site } from "@/content/site";
import { services, type Service } from "@/content/services";
import {
  BrushPrice,
  ButtonLink,
  Eyebrow,
  InstagramIcon,
  Page,
  Reveal,
  ServiceIcon,
  Swoosh,
  Tbc,
} from "@/components/ui";
import { ClosingCta, PartnerBand } from "@/components/sections";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Treatments & Services",
  description:
    "Deep tissue massage, sports massage, cupping (Cup Me Loose), Posture Reset and The Full Boona, with treatment for pain, injuries, imbalances and rehab at HD Performance Clinic, Glasgow.",
};

const serviceImages: Record<string, { src: string; alt: string } | undefined> = {
  "deep-tissue-massage": { src: "/images/ig-treatment.jpg", alt: "Hands-on treatment across a client's upper back and traps" },
  "sports-massage": { src: "/images/ig-fighter.jpg", alt: "A boxer in training" },
};

export default function TreatmentsPage() {
  return (
    <Page>
      {/* ============================================================ HERO */}
      <section className="grain relative overflow-hidden bg-ink text-white">
        <Swoosh className="pointer-events-none absolute -right-48 -bottom-72 w-[60rem] text-white/[0.04] animate-drift" />
        <div className="container-x relative z-10 grid gap-14 pt-36 pb-20 lg:grid-cols-12 lg:pt-44 lg:pb-28">
          <div className="lg:col-span-7">
            <p className="eyebrow text-white/50 animate-rise">Treatments &amp; services</p>
            <h1 className="display mt-8 text-[clamp(4.5rem,12vw,11.5rem)] animate-rise" style={{ animationDelay: "120ms" }}>
              Hands-on.
              <br />
              <span className="text-outline-white">Results-led.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70 animate-rise" style={{ animationDelay: "240ms" }}>
              Five treatments, one standard of care. Each is shaped by {site.practitioner.experienceYears} years of
              clinical experience in physiotherapy and occupational therapy, and built around pain, injuries,
              imbalances and rehab.
            </p>
            <div className="mt-10 flex flex-wrap gap-3 animate-rise" style={{ animationDelay: "340ms" }}>
              <ButtonLink href="#directory" variant="light" icon={false}>
                View all treatments
              </ButtonLink>
              <ButtonLink href="/contact" variant="outline-light">
                Book now
              </ButtonLink>
            </div>
          </div>

          {/* Price list card, after the clinic's own printed list */}
          <div className="lg:col-span-5">
            <div className="relative rounded-[2rem] bg-paper p-7 text-ink shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] animate-rise sm:p-9" style={{ animationDelay: "300ms" }}>
              <div className="flex items-center gap-4">
                <span className="h-px flex-1 bg-ink/20" />
                <h2 className="display text-5xl">Price list</h2>
                <span className="h-px flex-1 bg-ink/20" />
              </div>
              <ul className="mt-7 space-y-2.5">
                {services.map((s) => (
                  <li key={s.slug}>
                    <a
                      href={`#${s.slug}`}
                      className={cn(
                        "group flex items-center gap-4 rounded-2xl py-2.5 pr-2 pl-3 transition-colors",
                        s.signature ? "bg-ink text-white" : "hover:bg-bone",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-full",
                          s.signature ? "border border-white/30" : "bg-ink text-white",
                        )}
                      >
                        <ServiceIcon name={s.icon} className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="display block text-[1.7rem] leading-none">{s.name}</span>
                        <span className={cn("mt-1 block text-[0.62rem] font-semibold tracking-[0.18em] uppercase", s.signature ? "text-white/50" : "text-smoke")}>
                          {s.tagline}
                        </span>
                      </span>
                      <BrushPrice price={s.price} size="sm" tone={s.signature ? "light" : "dark"} />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.2em] text-smoke uppercase">
                Book now via DM
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================== FOCUS AREAS */}
      <section className="bg-paper py-24 lg:py-32" aria-labelledby="help-heading">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal>
                <Eyebrow className="text-smoke">What we help with</Eyebrow>
              </Reveal>
              <Reveal delay={80}>
                <h2 id="help-heading" className="display mt-6 text-[clamp(3.25rem,7vw,7rem)]">
                  Pain. Injuries.
                  <br />
                  Imbalances. Rehab.
                </h2>
              </Reveal>
            </div>
            <Reveal delay={140} className="space-y-4 lg:col-span-5">
              <p className="leading-relaxed text-smoke">
                Elite athlete or everyday client, every visit is shaped around what&rsquo;s going on for you, drawing
                on a clinical background in physiotherapy and occupational therapy.
              </p>
              <p className="text-sm text-smoke">
                <Tbc>Dedicated injury assessment / rehab session format &amp; pricing</Tbc>
              </p>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {focusAreas.map((area, i) => (
              <Reveal key={area.title} delay={i * 80} className="group relative overflow-hidden rounded-[1.5rem] border border-ink/10 bg-white p-8 transition-all duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-ink">
                <span className="display text-lg text-ink/30">0{i + 1}</span>
                <h3 className="display mt-10 text-5xl">{area.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-smoke">{area.body}</p>
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-ink transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================= DIRECTORY */}
      <section id="directory" className="bg-bone py-24 lg:py-32" aria-labelledby="directory-heading">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-32">
              <Eyebrow className="text-smoke">The treatments</Eyebrow>
              <h2 id="directory-heading" className="display mt-6 text-6xl">
                Treatment
                <br />
                directory
              </h2>
              <nav aria-label="Treatments" className="mt-10 hidden lg:block">
                <ol className="space-y-1 border-l border-ink/15">
                  {services.map((s, i) => (
                    <li key={s.slug}>
                      <a
                        href={`#${s.slug}`}
                        className="group -ml-px flex items-baseline gap-3 border-l border-transparent py-2 pl-5 text-sm text-smoke transition-colors hover:border-ink hover:text-ink"
                      >
                        <span className="text-xs tabular-nums opacity-60">0{i + 1}</span>
                        {s.name}
                      </a>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/blood-testing"
                      className="-ml-px flex items-baseline gap-3 border-l border-transparent py-2 pl-5 text-sm text-blood transition-colors hover:border-blood"
                    >
                      <span className="text-xs opacity-60">+</span>
                      Blood testing
                    </Link>
                  </li>
                </ol>
              </nav>
            </div>
          </aside>

          <div className="space-y-6 lg:col-span-9">
            {services.map((s, i) => (
              <ServiceArticle key={s.slug} service={s} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= GUIDANCE */}
      <section className="bg-paper py-24 lg:py-32">
        <div className="container-x">
          <Reveal className="relative overflow-hidden rounded-[2rem] bg-white p-10 ring-1 ring-ink/5 lg:p-20">
            <Quote className="size-12 text-ink/10" strokeWidth={1} aria-hidden />
            <p className="mt-6 max-w-4xl text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.15] font-medium tracking-tight">
              &ldquo;If you&rsquo;re unsure what you get, just ask and I&rsquo;ll guide you.&rdquo;
            </p>
            <p className="eyebrow mt-8 text-smoke">{site.practitioner.name}, HD Performance Clinic</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href={site.instagram.dmUrl} external variant="dark">
                Ask on Instagram
              </ButtonLink>
              <ButtonLink href="/contact?service=not-sure" variant="outline-dark">
                Help me choose
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      <PartnerBand />

      <ClosingCta title={["Book your", "treatment."]} />
    </Page>
  );
}

function ServiceArticle({ service: s, index }: { service: Service; index: number }) {
  const dark = !!s.signature;
  const img = serviceImages[s.slug];

  return (
    <Reveal
      as="article"
      className={cn(
        "scroll-mt-28 overflow-hidden rounded-[2rem]",
        dark ? "grain relative bg-ink text-white" : "bg-paper text-ink",
      )}
    >
      <div id={s.slug} className="relative z-10 grid gap-10 p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
        {dark && <Swoosh className="pointer-events-none absolute -top-32 -right-32 w-[34rem] text-white/[0.05]" />}

        <header className="relative lg:col-span-12">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-center gap-5">
              <span
                className={cn(
                  "grid size-16 shrink-0 place-items-center rounded-full",
                  dark ? "border border-white/25" : "bg-ink text-white",
                )}
              >
                <ServiceIcon name={s.icon} className="size-7" />
              </span>
              <div>
                <p className={cn("eyebrow", dark ? "text-white/50" : "text-smoke")}>
                  {dark ? "The signature session" : `Treatment 0${index + 1}`}
                </p>
                <h3 className="display mt-2 text-[clamp(3rem,6vw,5.5rem)]">{s.name}</h3>
              </div>
            </div>
            <BrushPrice price={s.price} tone={dark ? "light" : "dark"} size="lg" />
          </div>
          <p className={cn("mt-5 text-sm font-semibold tracking-[0.22em] uppercase", dark ? "text-white/60" : "text-smoke")}>
            {s.tagline}
          </p>
        </header>

        <div className={cn("relative space-y-8", img ? "lg:col-span-8" : "lg:col-span-12")}>
          <p className={cn("max-w-2xl text-lg leading-relaxed", dark ? "text-white/80" : "text-ink/80")}>
            {s.description}
          </p>

          <div className={cn("grid gap-8 border-t pt-8 md:grid-cols-2", dark ? "border-white/10" : "border-ink/10")}>
            <div>
              <h4 className={cn("eyebrow", dark ? "text-white/50" : "text-smoke")}>Suitable for</h4>
              <p className="mt-4 leading-relaxed">{s.suitableFor}</p>
              <p className={cn("mt-6 flex flex-wrap items-center gap-2 text-sm", dark ? "text-white/60" : "text-smoke")}>
                <Clock className="size-4" aria-hidden /> Session length:{" "}
                {s.duration ?? <Tbc>Duration</Tbc>}
              </p>
            </div>
            <div>
              <h4 className={cn("eyebrow", dark ? "text-white/50" : "text-smoke")}>
                {s.benefits.length ? "Key benefits" : "What's included"}
              </h4>
              {s.benefits.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {s.benefits.map((b) => (
                    <li key={b} className="flex gap-3 leading-snug">
                      <Check className={cn("mt-0.5 size-4 shrink-0", dark ? "text-white" : "text-ink")} strokeWidth={2.5} aria-hidden />
                      {b}
                    </li>
                  ))}
                </ul>
              ) : null}
              {s.pending && (
                <ul className="mt-4 space-y-2">
                  {s.pending.map((p) => (
                    <li key={p}>
                      <Tbc>{p}</Tbc>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <details className={cn("group rounded-2xl border", dark ? "border-white/15" : "border-ink/10 bg-white")}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-sm font-semibold">
              Good to know before your session
              <Plus className="size-5 transition-transform duration-500 group-open:rotate-45" aria-hidden />
            </summary>
            <ul className={cn("space-y-3 px-6 pb-6 text-sm leading-relaxed", dark ? "text-white/70" : "text-smoke")}>
              {s.goodToKnow.map((g) => (
                <li key={g} className="flex gap-3">
                  <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-current" />
                  {g}
                </li>
              ))}
            </ul>
          </details>

          <div className="flex flex-wrap gap-3">
            <ButtonLink href={`/contact?service=${s.slug}`} variant={dark ? "light" : "dark"}>
              Enquire about {s.shortName.replace(/ \(.*\)$/, "")}
            </ButtonLink>
            <a
              href={site.instagram.dmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-[0.8125rem] font-semibold tracking-[0.08em] uppercase transition-colors",
                dark ? "text-white/70 hover:text-white" : "text-smoke hover:text-ink",
              )}
            >
              <InstagramIcon className="size-4" /> Book via DM
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </div>
        </div>

        {img && (
          <Reveal mode="image" className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] lg:col-span-4">
            <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 22vw, 100vw" className="object-cover" />
          </Reveal>
        )}
      </div>
    </Reveal>
  );
}
