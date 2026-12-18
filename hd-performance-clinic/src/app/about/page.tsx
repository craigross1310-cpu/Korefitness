import type { Metadata } from "next";
import Image from "next/image";
import { Ear, MessageCircle, ScanSearch, Sparkles } from "lucide-react";
import { focusAreas, partner, site } from "@/content/site";
import { services } from "@/content/services";
import { trtXl } from "@/content/blood";
import { ButtonLink, Eyebrow, Page, Reveal, Swoosh, Tbc } from "@/components/ui";
import { ClosingCta } from "@/components/sections";

export const metadata: Metadata = {
  title: "About",
  description: `Meet ${site.practitioner.name}: ${site.practitioner.experience}. The philosophy and personal approach behind HD Performance Clinic, Glasgow.`,
};

const principles = [
  {
    icon: Ear,
    title: "Listen",
    body: "Every session starts with you: how you train, how you work, what hurts and what you want to get back to.",
  },
  {
    icon: ScanSearch,
    title: "Assess",
    body: "Look beyond the sore spot to the pain, injuries and imbalances behind it, drawing on a clinical background.",
  },
  {
    icon: Sparkles,
    title: "Treat",
    body: "Hands-on treatment matched to you, from deep tissue and sports massage to cupping and posture work.",
  },
  {
    icon: MessageCircle,
    title: "Guide",
    body: "Unsure what you need? Just ask. You'll be guided to the right treatment, before and after you book.",
  },
];

const differences = [
  {
    title: "Clinical roots",
    body: `${site.practitioner.experienceYears} years of clinical experience in physiotherapy and occupational therapy. That's the foundation behind every treatment.`,
  },
  {
    title: "Athlete-ready, everyone-welcome",
    body: "Trusted in the fight gym and open to everyday clients. The care is the same whoever walks in.",
  },
  {
    title: "A clearer picture",
    body: `Access to the ${trtXl.biomarkers}-biomarker Advanced TRT XL Blood Test for those who want to understand more about their health.`,
  },
  {
    title: "Recovery, extended",
    body: `A partnership with ${partner.fullName} in ${partner.location}, with 20% off sessions there for HD Performance clients.`,
  },
];

export default function AboutPage() {
  const p = site.practitioner;
  return (
    <Page>
      {/* ============================================================ HERO */}
      <section className="grain relative overflow-hidden bg-ink text-white">
        <Swoosh className="pointer-events-none absolute -top-40 -right-60 w-[60rem] text-white/[0.04] animate-drift" />
        <div className="container-x relative z-10 grid gap-14 pt-36 pb-24 lg:grid-cols-12 lg:items-end lg:pt-44 lg:pb-32">
          <div className="lg:col-span-7">
            <p className="eyebrow text-white/50 animate-rise">About HD Performance Clinic</p>
            <h1 className="display mt-8 text-[clamp(4.5rem,12vw,11rem)] animate-rise" style={{ animationDelay: "120ms" }}>
              The hands
              <br />
              <span className="text-outline-white">behind HD.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70 animate-rise" style={{ animationDelay: "240ms" }}>
              A Glasgow clinic built on {p.experienceYears} years of clinical experience, for elite athletes and
              everyday clients alike.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] animate-unveil" style={{ animationDelay: "200ms" }}>
              <Image
                src="/images/practitioner-gym.jpg"
                alt={`${p.name} of HD Performance Clinic with a client beside the boxing ring`}
                fill
                preload
                sizes="(min-width: 1024px) 38vw, 100vw"
                className="object-cover"
                quality={85}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================== PRACTITIONER */}
      <section className="bg-paper py-24 lg:py-36" aria-labelledby="practitioner-heading">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <Eyebrow className="text-smoke">Meet the practitioner</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="practitioner-heading" className="display mt-6 text-[clamp(5rem,12vw,10rem)]">
                {p.name}
              </h2>
            </Reveal>
            <Reveal delay={120} className="mt-4 flex flex-wrap gap-2 text-smoke">
              {p.surname ?? <Tbc>Surname</Tbc>}
              {p.title ?? <Tbc>Professional title &amp; registration</Tbc>}
            </Reveal>
            <Reveal delay={160} mode="image" className="relative mt-12 aspect-[4/3] overflow-hidden rounded-[1.5rem]">
              <Image
                src="/images/ig-selfie.jpg"
                alt={`${p.name} with a client in the gym`}
                fill
                sizes="(min-width: 1024px) 34vw, 100vw"
                className="object-cover"
              />
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal as="p" className="text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.25] font-medium tracking-tight">
              {p.name} brings {p.experience.replace("physiotherapy & occupational therapy", "physiotherapy and occupational therapy")} to
              every session, caring for elite athletes and everyday clients with the same standard.
            </Reveal>
            <Reveal delay={80} as="p" className="mt-8 leading-relaxed text-smoke">
              That clinical grounding shapes how HD Performance Clinic works: understanding the pain, injuries and
              imbalances behind what you feel, and supporting rehab so you can get back to training, competing and
              living well. From fighters preparing for their next bout to people who simply want to move without
              discomfort, the work is personal.
            </Reveal>

            <dl className="mt-14 divide-y divide-ink/10 border-y border-ink/10">
              <Reveal className="grid gap-3 py-6 sm:grid-cols-3">
                <dt className="eyebrow pt-1 text-smoke">Experience</dt>
                <dd className="font-medium sm:col-span-2">{p.experience.charAt(0).toUpperCase() + p.experience.slice(1)}</dd>
              </Reveal>
              <Reveal className="grid gap-3 py-6 sm:grid-cols-3">
                <dt className="eyebrow pt-1 text-smoke">Client care</dt>
                <dd className="font-medium sm:col-span-2">{site.bio[1]}</dd>
              </Reveal>
              <Reveal className="grid gap-3 py-6 sm:grid-cols-3">
                <dt className="eyebrow pt-1 text-smoke">Specialisms</dt>
                <dd className="flex flex-wrap gap-2 sm:col-span-2">
                  {focusAreas.map((f) => (
                    <span key={f.title} className="rounded-full border border-ink/15 px-3.5 py-1.5 text-sm font-medium">
                      {f.title}
                    </span>
                  ))}
                </dd>
              </Reveal>
              <Reveal className="grid gap-3 py-6 sm:grid-cols-3">
                <dt className="eyebrow pt-1 text-smoke">Treatments</dt>
                <dd className="text-sm leading-relaxed sm:col-span-2">{services.map((s) => s.name).join(" · ")}</dd>
              </Reveal>
              <Reveal className="grid gap-3 py-6 sm:grid-cols-3">
                <dt className="eyebrow pt-1 text-smoke">Qualifications</dt>
                <dd className="sm:col-span-2">
                  {p.qualifications ? (
                    <ul className="space-y-1">{p.qualifications.map((q) => <li key={q}>{q}</li>)}</ul>
                  ) : (
                    <Tbc>Qualifications &amp; professional registrations</Tbc>
                  )}
                </dd>
              </Reveal>
              <Reveal className="grid gap-3 py-6 sm:grid-cols-3">
                <dt className="eyebrow pt-1 text-smoke">Memberships</dt>
                <dd className="sm:col-span-2">
                  {p.memberships ? p.memberships.join(", ") : <Tbc>Professional memberships / insurance</Tbc>}
                </dd>
              </Reveal>
            </dl>
          </div>
        </div>
      </section>

      {/* ====================================================== PHILOSOPHY */}
      <section className="grain relative overflow-hidden bg-ink py-24 text-white lg:py-36" aria-labelledby="philosophy-heading">
        <div className="container-x relative z-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal>
                <Eyebrow className="text-white/50">The clinic philosophy</Eyebrow>
              </Reveal>
              <Reveal delay={80}>
                <h2 id="philosophy-heading" className="display mt-6 text-[clamp(3.5rem,8vw,8rem)]">
                  Understand.
                  <br />
                  Recover. <span className="text-outline-white">Perform.</span>
                </h2>
              </Reveal>
            </div>
            <Reveal delay={140} as="p" className="max-w-md leading-relaxed text-white/65 lg:col-span-5">
              Good treatment doesn&rsquo;t start on the table. It starts with understanding the person: their body,
              their goals and what&rsquo;s getting in the way.
            </Reveal>
          </div>

          <ol className="mt-16 grid gap-px overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-4">
            {principles.map((pr, i) => (
              <Reveal as="li" key={pr.title} delay={i * 100} className="group relative bg-ink p-8 transition-colors duration-500 hover:bg-graphite lg:p-10">
                <div className="flex items-center justify-between">
                  <pr.icon className="size-7 text-white/80" strokeWidth={1.25} aria-hidden />
                  <span className="display text-lg text-white/30">0{i + 1}</span>
                </div>
                <h3 className="display mt-16 text-6xl">{pr.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-white/60">{pr.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ===================================================== DIFFERENT */}
      <section className="bg-bone py-24 lg:py-36" aria-labelledby="different-heading">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <Reveal>
                <Eyebrow className="text-smoke">What makes us different</Eyebrow>
              </Reveal>
              <Reveal delay={80}>
                <h2 id="different-heading" className="display mt-6 text-[clamp(3.25rem,6vw,6rem)]">
                  Not your
                  <br />
                  average clinic.
                </h2>
              </Reveal>
            </div>
          </div>
          <ol className="lg:col-span-8">
            {differences.map((d, i) => (
              <Reveal
                as="li"
                key={d.title}
                className="group grid gap-4 border-t border-ink/15 py-10 transition-colors last:border-b sm:grid-cols-12 sm:gap-8"
              >
                <span className="display text-6xl text-ink/20 transition-colors duration-500 group-hover:text-ink sm:col-span-2">
                  0{i + 1}
                </span>
                <div className="sm:col-span-10">
                  <h3 className="display text-5xl">{d.title}</h3>
                  <p className="mt-3 max-w-xl leading-relaxed text-smoke">{d.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* =================================================== PERSONAL */}
      <section className="bg-paper py-24 lg:py-36" aria-labelledby="personal-heading">
        <div className="container-x">
          <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
            <Reveal mode="image" className="relative aspect-[4/5] overflow-hidden rounded-[2rem] lg:col-span-5">
              <Image
                src="/images/ig-welcome.jpg"
                alt="Welcome HD Performance Clinic to the team. Top level training, top level recovery, keeping this body right in between sessions. Thank you Hannah."
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </Reveal>
            <div className="lg:col-span-6 lg:col-start-7">
              <Reveal>
                <Eyebrow className="text-smoke">A personal approach</Eyebrow>
              </Reveal>
              <Reveal delay={80}>
                <h2 id="personal-heading" className="display mt-6 text-[clamp(3.25rem,6vw,6rem)]">
                  Top level training.
                  <br />
                  Top level recovery.
                </h2>
              </Reveal>
              <Reveal delay={140} as="p" className="mt-8 text-lg leading-relaxed text-smoke">
                Those words come from the fight camp that welcomed HD Performance Clinic to the team, &ldquo;keeping this
                body right in between sessions.&rdquo; It&rsquo;s the same promise to every client: an individual
                assessment, treatment tailored to you and ongoing support between sessions.
              </Reveal>
              <ul className="mt-10 space-y-4">
                {[
                  "Individual attention, every session",
                  "Treatment tailored to your body and goals",
                  "Honest guidance on what you actually need",
                  "Advice to keep you right between sessions",
                ].map((t, i) => (
                  <Reveal as="li" key={t} delay={i * 70} className="flex items-center gap-4 border-b border-ink/10 pb-4 font-medium">
                    <span className="display text-xl text-ink/30">0{i + 1}</span>
                    {t}
                  </Reveal>
                ))}
              </ul>
              <Reveal delay={200} className="mt-10 flex flex-wrap gap-3">
                <ButtonLink href="/treatments" variant="dark">
                  View treatments
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline-dark">
                  Get in touch
                </ButtonLink>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <ClosingCta title={["Let's get", "you moving."]} />
    </Page>
  );
}
