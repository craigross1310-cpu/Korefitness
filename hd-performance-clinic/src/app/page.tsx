import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Crown,
  Droplet,
  Handshake,
  MapPin,
  MessageCircle,
  Stethoscope,
  Trophy,
} from "lucide-react";
import { focusAreas, partner, site } from "@/content/site";
import { services } from "@/content/services";
import { trtXl } from "@/content/blood";
import {
  BrushPrice,
  ButtonLink,
  Eyebrow,
  Logo,
  Page,
  Reveal,
  ServiceIcon,
  Swoosh,
} from "@/components/ui";
import { ClosingCta, InstagramStrip, Marquee, PartnerBand } from "@/components/sections";
import { cn } from "@/lib/cn";

const previews = [
  {
    href: "/treatments#sports-massage",
    icon: "sports" as const,
    kicker: "Massage therapy",
    title: "Sports & Deep Tissue",
    line: "Prepare. Perform. Recover.",
    price: "£55",
  },
  {
    href: "/treatments#cup-me-loose",
    icon: "cupping" as const,
    kicker: "Cupping",
    title: "Cup Me Loose",
    line: "Cup it. Release it. Feel it.",
    price: "£55",
  },
  {
    href: "/treatments#posture-reset",
    icon: "posture" as const,
    kicker: "Posture",
    title: "Posture Reset",
    line: "Realign. Reset. Restore.",
    price: "£60",
  },
  {
    href: "/blood-testing",
    icon: "blood" as const,
    kicker: "HD Blood Clinic",
    title: "Advanced Blood Testing",
    line: `${trtXl.biomarkers} biomarkers. Know your body.`,
    price: null,
    blood: true,
  },
];

const differentiators = [
  {
    icon: Stethoscope,
    title: `${site.practitioner.experienceYears} years' clinical experience`,
    body: "A background in physiotherapy and occupational therapy behind every session.",
  },
  {
    icon: Trophy,
    title: "Elite athletes & everyday clients",
    body: "The same standard of care whether you're fight-camp ready or just want to move without pain.",
  },
  {
    icon: Droplet,
    title: "Beyond the treatment table",
    body: `A ${trtXl.biomarkers}-biomarker blood panel through HD Blood Clinic, for a clearer picture of your health.`,
  },
  {
    icon: MessageCircle,
    title: "Guided, never guessed",
    body: "Unsure what you need? Just ask and you'll be guided to the right treatment.",
  },
  {
    icon: Banknote,
    title: "Clear, simple pricing",
    body: "Every treatment on one straightforward price list: £55 to £60.",
  },
  {
    icon: Handshake,
    title: "Recovery partnership",
    body: `Partnered with ${partner.fullName}, ${partner.location}, with exclusive offers both ways.`,
  },
];

export default function HomePage() {
  const signature = services.find((s) => s.signature)!;

  return (
    <Page>
      {/* ============================================================ HERO */}
      <section className="grain relative isolate overflow-hidden bg-ink text-white">
        <Swoosh className="pointer-events-none absolute -top-40 -left-56 w-[64rem] text-white/[0.035] animate-drift" />
        <div className="container-x relative z-10 grid min-h-[100svh] gap-12 pt-32 pb-16 lg:grid-cols-12 lg:gap-8 lg:pt-36 lg:pb-20">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="eyebrow flex flex-wrap items-center gap-x-4 gap-y-2 text-white/60 animate-rise" style={{ animationDelay: "100ms" }}>
              <span className="inline-flex items-center gap-2">
                <MapPin className="size-3.5" aria-hidden /> Glasgow
              </span>
              <span aria-hidden className="h-px w-6 bg-white/30" />
              {site.practitioner.experienceYears} years&rsquo; clinical experience
            </p>

            <h1 className="display mt-8 text-[clamp(4rem,9.4vw,9.75rem)]">
              <span className="block overflow-hidden">
                <span className="block animate-rise" style={{ animationDelay: "180ms" }}>Performance.</span>
              </span>
              <span className="block overflow-hidden">
                <span className="block animate-rise" style={{ animationDelay: "280ms" }}>Recovery.</span>
              </span>
              <span className="block overflow-hidden">
                <span className="text-outline-white block animate-rise" style={{ animationDelay: "380ms" }}>Results.</span>
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70 animate-rise" style={{ animationDelay: "500ms" }}>
              Hands-on treatment for pain, injuries, imbalances and rehab, grounded in clinical experience in
              physiotherapy and occupational therapy. Built for elite athletes and everyday clients alike.
            </p>

            <div className="mt-10 flex flex-wrap gap-3 animate-rise" style={{ animationDelay: "620ms" }}>
              <ButtonLink href="/treatments" variant="light">
                Explore our services
              </ButtonLink>
              <ButtonLink href="/contact" variant="outline-light">
                Book an appointment
              </ButtonLink>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2rem] lg:mt-6 lg:max-w-none animate-unveil" style={{ animationDelay: "250ms" }}>
              <Image
                src="/images/practitioner-gym.jpg"
                alt="Hannah of HD Performance Clinic with a client beside the boxing ring"
                fill
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 38vw, 90vw"
                className="object-cover"
                quality={85}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/10" />
              <div className="absolute right-5 bottom-5 left-5 flex items-end justify-end gap-4">
                <p className="eyebrow max-w-[14rem] text-right text-white/80">Elite athlete &amp; everyday client care</p>
              </div>
            </div>
            <div
              className="absolute -bottom-2 left-0 hidden w-64 rounded-2xl border border-white/10 bg-ink/80 p-5 backdrop-blur-md sm:block lg:-left-12 animate-rise"
              style={{ animationDelay: "900ms" }}
            >
              <p className="eyebrow text-white/50">{site.address.note}</p>
              <p className="mt-2 text-sm leading-relaxed text-white">{site.address.full}</p>
            </div>
          </div>
        </div>

        <div className="container-x relative z-10 hidden pb-10 lg:block">
          <div className="flex items-center justify-between border-t border-white/10 pt-6 text-white/50">
            <ul className="flex gap-10 text-[0.72rem] font-medium tracking-[0.25em] uppercase">
              {focusAreas.map((f) => (
                <li key={f.title}>{f.title}</li>
              ))}
            </ul>
            <a href="#intro" className="eyebrow group flex items-center gap-3 hover:text-white">
              Scroll
              <span className="grid size-9 place-items-center rounded-full border border-white/20 transition-transform group-hover:translate-y-1">
                <ArrowRight className="size-3.5 rotate-90" aria-hidden />
              </span>
            </a>
          </div>
        </div>
      </section>

      <Marquee />

      {/* ========================================================== INTRO */}
      <section id="intro" className="bg-paper py-24 lg:py-36">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <Eyebrow className="text-smoke">The clinic</Eyebrow>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Reveal as="h2" className="text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.15] font-medium tracking-tight">
              Treatment that starts with <em className="not-italic text-smoke">you</em>: how you train, how you
              work and what your body is telling you. Then a plan to get you moving, recovering and performing
              at your best.
            </Reveal>
            <div className="mt-16 grid gap-10 border-t border-ink/10 pt-10 sm:grid-cols-3">
              {[
                { k: `${site.practitioner.experienceYears}`, l: "Years of clinical experience in physiotherapy & OT" },
                { k: `${services.length}`, l: "Signature hands-on treatments" },
                { k: `${trtXl.biomarkers}`, l: "Biomarkers in the Advanced TRT XL blood test" },
              ].map((stat, i) => (
                <Reveal key={stat.l} delay={i * 100}>
                  <p className="display text-7xl lg:text-8xl">{stat.k}</p>
                  <p className="mt-3 max-w-[14rem] text-sm leading-relaxed text-smoke">{stat.l}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================= SERVICES */}
      <section className="bg-bone py-24 lg:py-32" aria-labelledby="services-heading">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <Reveal>
                <Eyebrow className="text-smoke">Explore our services</Eyebrow>
              </Reveal>
              <Reveal delay={80}>
                <h2 id="services-heading" className="display mt-6 text-[clamp(3.25rem,7vw,7rem)]">
                  What we do
                </h2>
              </Reveal>
            </div>
            <Reveal delay={120} as="p" className="max-w-sm text-smoke">
              From deep tissue work to a full picture of your blood, each service is built around performance and
              recovery.
            </Reveal>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {previews.map((card, i) => (
              <Reveal key={card.title} delay={i * 90}>
                <Link
                  href={card.href}
                  className={cn(
                    "group relative flex h-full min-h-[26rem] flex-col overflow-hidden rounded-[1.75rem] p-7 transition-all duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1.5",
                    card.blood
                      ? "bg-blood-ink text-white"
                      : "bg-paper text-ink hover:bg-ink hover:text-white",
                  )}
                >
                  {card.blood && (
                    <>
                      <Image
                        src="/images/blood-atmosphere.jpg"
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="object-cover opacity-40 transition-all duration-[1.2s] group-hover:scale-110 group-hover:opacity-60"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-blood-ink via-blood-ink/60 to-transparent" />
                    </>
                  )}
                  <div className="relative flex items-start justify-between">
                    <span
                      className={cn(
                        "grid size-14 place-items-center rounded-full border transition-colors duration-500",
                        card.blood ? "border-blood/60 text-blood" : "border-ink/15 group-hover:border-white/25",
                      )}
                    >
                      <ServiceIcon name={card.icon} className="size-6" />
                    </span>
                    <span className="display text-xl opacity-40">0{i + 1}</span>
                  </div>
                  <div className="relative mt-auto">
                    <p className={cn("eyebrow", card.blood ? "text-blood" : "text-smoke group-hover:text-white/50")}>
                      {card.kicker}
                    </p>
                    <h3 className="display mt-3 text-5xl">{card.title}</h3>
                    <p className={cn("mt-3 text-sm", card.blood ? "text-white/70" : "text-smoke group-hover:text-white/60")}>
                      {card.line}
                    </p>
                    <div
                      className={cn(
                        "mt-7 flex items-center justify-between border-t pt-5",
                        card.blood ? "border-white/15" : "border-ink/10 group-hover:border-white/15",
                      )}
                    >
                      <span className="text-sm font-semibold">
                        {card.price ? `From ${card.price}` : "64-biomarker panel"}
                      </span>
                      <span
                        className={cn(
                          "grid size-10 place-items-center rounded-full transition-all duration-500 group-hover:rotate-45",
                          card.blood ? "bg-blood text-white" : "bg-ink text-white group-hover:bg-white group-hover:text-ink",
                        )}
                      >
                        <ArrowUpRight className="size-4" aria-hidden />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          {/* Signature */}
          <Reveal className="mt-4">
            <Link
              href={`/treatments#${signature.slug}`}
              className="group relative flex flex-col gap-8 overflow-hidden rounded-[1.75rem] bg-ink p-8 text-white md:flex-row md:items-center md:justify-between lg:p-12"
            >
              <Swoosh className="pointer-events-none absolute -right-20 -bottom-48 w-[36rem] text-white/[0.06] transition-transform duration-[1.5s] group-hover:-translate-y-6" />
              <div className="relative flex items-center gap-6">
                <span className="grid size-16 shrink-0 place-items-center rounded-full border border-white/20">
                  <Crown className="size-7" strokeWidth={1.25} aria-hidden />
                </span>
                <div>
                  <p className="eyebrow text-white/50">The signature session</p>
                  <p className="display mt-2 text-6xl lg:text-7xl">{signature.name}</p>
                </div>
              </div>
              <div className="relative flex items-center gap-6">
                <BrushPrice price={signature.price} tone="light" size="md" />
                <span className="flex items-center gap-2 text-sm font-semibold tracking-wider uppercase">
                  Discover <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden />
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ============================================ HEALTH & PERFORMANCE */}
      <section className="grain relative overflow-hidden bg-ink py-24 text-white lg:py-36">
        <div className="container-x relative z-10 grid gap-16 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <Reveal>
              <Eyebrow className="text-white/50">Health &amp; performance</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="display mt-6 text-[clamp(3.25rem,7vw,7.5rem)]">
                Look beyond
                <br />
                <span className="text-outline-white">the symptom.</span>
              </h2>
            </Reveal>
            <Reveal delay={140} as="p" className="mt-8 max-w-lg text-lg leading-relaxed text-white/70">
              Pain is rarely the whole story. Understanding how you move, train and recover, and where your
              imbalances sit, is how treatment becomes progress. For a deeper picture, blood testing offers insight
              into what&rsquo;s happening beneath the surface.
            </Reveal>
            <Reveal delay={200} className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/blood-testing" variant="blood">
                Explore blood testing
              </ButtonLink>
              <ButtonLink href="/about" variant="outline-light">
                Our approach
              </ButtonLink>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <ol className="grid gap-px overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/10 sm:grid-cols-2">
              {focusAreas.map((area, i) => (
                <Reveal as="li" key={area.title} delay={i * 90} className="group bg-ink p-8 transition-colors duration-500 hover:bg-graphite">
                  <span className="display text-lg text-white/30">0{i + 1}</span>
                  <h3 className="display mt-6 text-5xl transition-transform duration-500 group-hover:translate-x-1">{area.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">{area.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ======================================================= PRACTITIONER */}
      <section className="bg-paper py-24 lg:py-36" aria-labelledby="meet-heading">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="relative lg:col-span-5">
            <Reveal mode="image" className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
              <Image
                src="/images/ig-selfie.jpg"
                alt="Hannah, the practitioner behind HD Performance Clinic, with a client"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover grayscale transition-all duration-[1.2s] hover:grayscale-0"
              />
            </Reveal>
            <div className="absolute -right-4 -bottom-6 rounded-2xl bg-ink p-5 text-white shadow-2xl lg:-right-10">
              <p className="display text-5xl">{site.practitioner.experienceYears}</p>
              <p className="eyebrow mt-1 text-white/60">Years clinical</p>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <Eyebrow className="text-smoke">Meet the practitioner</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="meet-heading" className="display mt-6 text-[clamp(4rem,9vw,8.5rem)]">
                {site.practitioner.name}
              </h2>
            </Reveal>
            <Reveal delay={140} as="p" className="mt-6 text-xl leading-relaxed font-medium">
              {site.practitioner.experience.charAt(0).toUpperCase() + site.practitioner.experience.slice(1)}, now
              bringing that clinical background to athletes and everyday clients in Glasgow.
            </Reveal>
            <Reveal delay={200} as="p" className="mt-5 max-w-lg leading-relaxed text-smoke">
              From fighters in camp to people who simply want to move without pain, the approach is the same:
              listen, assess, treat and guide.
            </Reveal>
            <Reveal delay={260} className="mt-10">
              <ButtonLink href="/about" variant="dark">
                About {site.practitioner.name}
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================================================= WHY */}
      <section className="bg-bone py-24 lg:py-36" aria-labelledby="why-heading">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Reveal>
                <Eyebrow className="text-smoke">Why HD Performance</Eyebrow>
              </Reveal>
              <Reveal delay={80}>
                <h2 id="why-heading" className="display mt-6 text-[clamp(3.25rem,6.5vw,6.5rem)]">
                  Care with
                  <br />
                  clinical depth.
                </h2>
              </Reveal>
            </div>
            <div className="lg:col-span-7">
              <div className="grid gap-px overflow-hidden rounded-[1.75rem] bg-ink/10 sm:grid-cols-2">
                {differentiators.map((d, i) => (
                  <Reveal key={d.title} delay={(i % 2) * 90} className="group bg-bone p-8 transition-colors duration-500 hover:bg-paper">
                    <d.icon className="size-7 transition-transform duration-500 group-hover:-translate-y-1" strokeWidth={1.25} aria-hidden />
                    <h3 className="mt-8 text-lg font-semibold tracking-tight">{d.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-smoke">{d.body}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <PartnerBand variant="compact" />

      <InstagramStrip />

      {/* ============================================ VISIT */}
      <section className="bg-paper pb-24 lg:pb-32">
        <div className="container-x">
          <Reveal className="grid overflow-hidden rounded-[2rem] bg-white ring-1 ring-ink/5 md:grid-cols-2">
            <div className="flex flex-col justify-between gap-10 p-8 lg:p-14">
              <div>
                <p className="eyebrow text-smoke">{site.address.note}</p>
                <p className="display mt-5 text-5xl lg:text-6xl">
                  {site.address.line1}
                  <br />
                  {site.address.city} {site.address.postcode}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/contact#visit" variant="dark">
                  Get directions
                </ButtonLink>
              </div>
            </div>
            <div className="relative grid min-h-72 place-items-center bg-ink p-10">
              <Logo height={180} className="opacity-95" />
            </div>
          </Reveal>
        </div>
      </section>

      <ClosingCta />
    </Page>
  );
}
