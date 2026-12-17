import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import { PageTransition } from "@/components/page-transition";
import { ButtonLink } from "@/components/button";
import { Reveal, RevealLines } from "@/components/reveal";
import { SectionLabel } from "@/components/section-label";
import { PricingExplorer } from "@/components/pricing-explorer";
import { LivePricing } from "@/components/live-pricing";
import { Accordion } from "@/components/accordion";
import { CtaBand } from "@/components/cta-band";
import { byGroup, perClass, priceById, pricingMeta } from "@/data/pricing";
import { pricingFaqs } from "@/data/content";
import { booking, policies } from "@/data/studio";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Pricing & Memberships",
  description:
    "Aura Lagree Studio pricing: Starter Trial 3 classes for £45, single classes, class packs and monthly memberships from £79. Find the way to train that suits you.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  const trial = priceById("starter-trial");
  const memberships = byGroup("membership");
  const packs = byGroup("pack");
  const offers = byGroup("offer");
  const membershipPerks = priceById("starter-membership").perks;
  const membershipTerms = priceById("starter-membership").terms;

  return (
    <PageTransition>
      {/* Hero with intro-offer spotlight */}
      <section className="relative isolate overflow-hidden bg-ink grain">
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[46%] lg:block">
          <Image src="/images/reserved.jpg" alt="" fill preload sizes="46vw" quality={75} className="object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent" />
        </div>
        <div className="mx-auto grid max-w-[1600px] gap-14 px-5 pb-20 pt-36 md:px-10 md:pb-28 md:pt-44 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal y={10}><SectionLabel index="04">Pricing</SectionLabel></Reveal>
            <RevealLines
              immediate
              delay={0.1}
              as="h1"
              className="display mt-8 text-[2.7rem] sm:text-6xl lg:text-[6.4rem]"
              lines={["Invest in", <>your <span className="serif-accent text-glow">strength.</span></>]}
            />
            <Reveal delay={0.4} className="mt-10 max-w-lg text-lg leading-relaxed text-ivory/70">
              One-off classes, flexible packs and monthly memberships. Every credit is redeemable against every class on the timetable.
            </Reveal>
          </div>

          <Reveal delay={0.5} className="lg:col-span-5">
            <article id="intro-offer" className="relative scroll-mt-28 bg-ivory p-8 text-ink md:p-10">
              <div className="flex items-center justify-between">
                <p className="eyebrow text-umber">Intro offer · {trial.badge}</p>
                <span className="crosshair text-umber" aria-hidden />
              </div>
              <h2 className="display mt-6 text-3xl">{trial.name}</h2>
              <div className="mt-6 flex items-end gap-6">
                <p className="text-7xl font-light tracking-tight tabular-nums md:text-8xl">£{trial.price}</p>
                <p className="pb-3 text-sm leading-snug text-ink/60">
                  {trial.credits} classes
                  <br />
                  {perClass(trial)} per class
                </p>
              </div>
              <p className="mt-6 leading-relaxed text-ink/70">{trial.headline}</p>
              <ul className="mt-6 space-y-2 text-sm text-ink/70">
                {[trial.validity, ...trial.perks, ...trial.terms].map((t) => (
                  <li key={t} className="flex gap-2"><Check aria-hidden strokeWidth={1.25} className="mt-0.5 size-4 shrink-0 text-umber" />{t}</li>
                ))}
              </ul>
              <ButtonLink href={booking.pricing} variant="ink" className="mt-8 w-full">Start your trial</ButtonLink>
            </article>
          </Reveal>
        </div>
      </section>

      {/* Find your way to move */}
      <section className="bg-paper text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <div className="mb-14 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="01">Your rhythm</SectionLabel>
              <RevealLines className="display mt-10 text-[2.3rem] sm:text-6xl lg:text-[4.6rem]" lines={["Find your way", <>to <span className="serif-accent text-umber">move.</span></>]} />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <p className="text-lg leading-relaxed text-ink/65">
                Trying your first class or building a regular routine? Tell us how often you&apos;d like to train and we&apos;ll point you to the option that fits. The studio recommends 2–3 classes a week for the best results.
              </p>
            </Reveal>
          </div>
          <PricingExplorer />
        </div>
      </section>

      {/* Memberships */}
      <section id="memberships" className="bg-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="02">Memberships</SectionLabel>
              <RevealLines className="display mt-10 text-[2.3rem] sm:text-6xl lg:text-[4.6rem]" lines={["Make it a", <><span className="serif-accent text-glow">ritual.</span></>]} />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <p className="leading-relaxed text-ivory/60">Monthly class credits, billed from your purchase date, with perks for members.</p>
            </Reveal>
          </div>

          <div className="mt-16 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {memberships.map((m, i) => {
              const featured = m.badge === "Most popular";
              return (
                <Reveal key={m.id} delay={i * 0.08} className={cn(featured && "xl:-mt-8")}>
                  <article
                    className={cn(
                      "group relative flex h-full flex-col p-8 transition-all duration-700 ease-(--ease-aura) hover:-translate-y-1",
                      featured ? "bg-ivory text-ink" : "border border-ivory/12 bg-ivory/[0.02] hover:border-ivory/30",
                      m.soldOut && "opacity-75",
                    )}
                  >
                    <div className="flex min-h-7 items-start justify-between gap-3">
                      <p className={cn("eyebrow", featured ? "text-umber" : "text-ivory/45")}>
                        {m.credits === "unlimited" ? "Unlimited" : `${m.credits} credits / month`}
                      </p>
                      {m.badge && <span className="bg-ink px-2.5 py-1 eyebrow text-[10px]! text-glow">{m.badge}</span>}
                      {m.soldOut && <span className="border border-ivory/30 px-2.5 py-1 eyebrow text-[10px]!">Sold out</span>}
                    </div>
                    <h3 className="display mt-10 text-3xl">{m.name}</h3>
                    <p className="mt-6 flex items-baseline gap-2">
                      <span className="text-6xl font-light tracking-tight tabular-nums">£{m.price}</span>
                      <span className={cn("text-sm", featured ? "text-ink/50" : "text-ivory/45")}>/ month</span>
                    </p>
                    <p className={cn("mt-3 text-sm", featured ? "text-ink/60" : "text-ivory/55")}>
                      {m.credits === "unlimited" ? "As low as £6.60 per class" : `${perClass(m)} per class`}
                      {m.saving && <> · {m.saving}</>}
                    </p>
                    <p className={cn("mt-8 leading-relaxed", featured ? "text-ink/75" : "text-ivory/70")}>{m.headline}</p>
                    {m.credits === "unlimited" && (
                      <p className={cn("mt-4 text-sm", "text-ivory/55")}>Includes the option to pause for 2 months a year.</p>
                    )}
                    <div className="mt-auto pt-10">
                      <a
                        href={booking.pricing}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "flex h-12 items-center justify-between border-t pt-1 eyebrow transition-colors",
                          featured ? "border-ink/15 hover:text-umber" : "border-ivory/12 hover:text-glow",
                        )}
                      >
                        {m.soldOut ? "Check availability" : `Join ${m.name}`}
                        <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        <span className="sr-only">(opens pricing on {booking.provider} in a new tab)</span>
                      </a>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-14 grid gap-10 border-t border-ivory/10 pt-10 md:grid-cols-2">
            <Reveal>
              <p className="eyebrow text-champagne">Every membership includes</p>
              <ul className="mt-5 space-y-3 text-ivory/75">
                {membershipPerks.map((p) => (
                  <li key={p} className="flex gap-3"><Check aria-hidden strokeWidth={1.25} className="mt-1 size-4 shrink-0 text-champagne" />{p}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="eyebrow text-ivory/45">Membership terms</p>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-ivory/55">
                {membershipTerms.map((t) => <li key={t}>{t}.</li>)}
                <li>The Regular membership is listed as limited availability.</li>
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Class packs */}
      <section id="packs" className="bg-bone text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-32">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionLabel index="03">Classes &amp; packs</SectionLabel>
              <RevealLines className="display mt-10 text-[2.3rem] sm:text-5xl lg:text-[3.8rem]" lines={["No", <><span className="serif-accent text-umber">commitment.</span></>]} />
              <Reveal delay={0.1}><p className="mt-8 max-w-sm leading-relaxed text-ink/65">Pay as you go. Packs are redeemable against all classes.</p></Reveal>
            </div>
            <div className="lg:col-span-8">
              <ul className="border-t border-ink/15">
                {packs.map((p, i) => (
                  <Reveal as="li" key={p.id} delay={i * 0.06} className="border-b border-ink/15">
                    <a
                      href={booking.pricing}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group grid grid-cols-12 items-center gap-4 py-8"
                    >
                      <span className="col-span-12 md:col-span-5">
                        <span className="display block text-2xl md:text-3xl">{p.name}</span>
                        <span className="mt-2 block text-sm text-ink/55">{p.headline}</span>
                      </span>
                      <span className="col-span-6 text-sm text-ink/60 md:col-span-3">
                        {p.validity}
                        <br />
                        <span className="text-ink/45">{perClass(p)} per class</span>
                      </span>
                      <span className="col-span-6 flex items-center justify-end gap-5 md:col-span-4">
                        <span className="text-5xl font-light tracking-tight tabular-nums">£{p.price}</span>
                        <span className="flex size-11 items-center justify-center rounded-full border border-ink/20 transition-all duration-500 group-hover:bg-ink group-hover:text-ivory">
                          <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4" />
                        </span>
                      </span>
                      <span className="sr-only">Buy {p.name} on {booking.provider} (opens in a new tab)</span>
                    </a>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>

          {/* Offers & gift */}
          <div className="mt-20 grid gap-4 md:grid-cols-3">
            {offers.map((o, i) => (
              <Reveal key={o.id} delay={i * 0.06} className="relative flex flex-col border border-umber/30 bg-paper p-8">
                <span className="absolute right-6 top-6 eyebrow text-[10px]! text-umber">{o.badge}</span>
                <p className="eyebrow text-ink/50">{o.credits} credits</p>
                <h3 className="display mt-6 text-xl">{o.name}</h3>
                <p className="mt-4 text-5xl font-light tabular-nums">£{o.price}</p>
                <p className="mt-2 text-sm text-ink/55">{perClass(o)} per class · {o.validity}</p>
                <p className="mt-6 text-xs text-ink/45">{o.terms[0]}. Listed on the studio&apos;s pricing page as a Black Friday offer.</p>
              </Reveal>
            ))}
            <Reveal delay={0.12} className="flex flex-col justify-between bg-ink p-8 text-ivory">
              <div>
                <p className="eyebrow text-champagne">Gift card · Any value</p>
                <p className="mt-6 text-3xl leading-tight">Give someone the <span className="serif-accent text-glow">shake.</span></p>
              </div>
              <a href={booking.pricing} target="_blank" rel="noopener noreferrer" className="mt-10 inline-flex items-center gap-2 eyebrow text-ivory/80 hover:text-glow">
                Buy a gift card <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4" />
              </a>
            </Reveal>
          </div>

          <div className="mt-16">
            <LivePricing />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-ivory text-ink">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-5 py-24 md:px-10 md:py-32 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel index="04">Good to know</SectionLabel>
            <RevealLines className="display mt-10 text-[2.2rem] sm:text-5xl" lines={["Credits,", "memberships", "& booking"]} />
            <Reveal delay={0.1} className="mt-8 space-y-3 text-sm text-ink/55">
              <p>{policies.noShow}</p>
              <p>
                Prices as listed on {pricingMeta.source}, checked {pricingMeta.checkedOn}. Final prices and terms are confirmed at checkout.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Accordion items={pricingFaqs} tone="light" defaultOpen={0} />
          </div>
        </div>
      </section>

      <CtaBand
        lines={["Three classes.", "Three weeks.", <><span className="serif-accent text-glow">£45.</span></>]}
        body="The Starter Trial is the studio's introduction for people new to Lagree. Buy it on Arketa, then book a Foundations class."
        primary={{ href: "/timetable?class=foundations#schedule", label: "Find a Foundations class" }}
        image="/images/studio-wide.jpg"
        alt="The Aura Lagree studio"
      />
    </PageTransition>
  );
}
