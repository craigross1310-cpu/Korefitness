"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { perClass, priceById, type PriceOption } from "@/data/pricing";
import { booking } from "@/data/studio";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

const rhythms = [
  { id: "try", label: "I'm new", sub: "Trying Lagree", pick: "starter-trial", alt: "single", note: "Three classes in three weeks is enough to learn the method and feel the shake. Prefer one class first? A single class is £25." },
  { id: "1", label: "Once a week", sub: "≈ 4 a month", pick: "starter-membership", alt: "three-pack", note: "A steady weekly habit. If your month is unpredictable, the 3 Class Pack (£66, use within a month) keeps things flexible." },
  { id: "2", label: "Twice a week", sub: "≈ 8 a month", pick: "regular-membership", alt: "twenty-pack", note: "The studio's most popular membership, and inside the 2–3 classes a week they recommend for results." },
  { id: "3", label: "Three times", sub: "≈ 12 a month", pick: "dedicated-membership", alt: "twenty-pack", note: "The top of the studio's recommended range, at the lowest per-class price of the credit memberships." },
  { id: "daily", label: "As often as I can", sub: "Unlimited", pick: "unlimited", alt: "dedicated-membership", note: "Unlimited is currently listed as sold out. Check the live pricing page for availability; Dedicated is the next best value." },
] as const;

function Price({ p, size = "lg" }: { p: PriceOption; size?: "lg" | "sm" }) {
  return (
    <p className="flex items-baseline gap-2">
      <span className={cn("font-light tracking-tight tabular-nums", size === "lg" ? "text-6xl md:text-7xl" : "text-4xl")}>£{p.price}</span>
      {p.cadence && <span className="text-sm text-current/55">/ month</span>}
    </p>
  );
}

/** “Find your way to move”: choose a training rhythm, see the option that fits and what it costs per class. */
export function PricingExplorer() {
  const [r, setR] = useState<(typeof rhythms)[number]["id"]>("try");
  const rhythm = rhythms.find((x) => x.id === r)!;
  const pick = priceById(rhythm.pick);
  const alt = priceById(rhythm.alt);
  const pc = pick.credits === "unlimited" ? "£6.60 at its best" : perClass(pick);

  return (
    <div>
      <div role="radiogroup" aria-label="How often would you like to train?" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {rhythms.map((x) => (
          <button
            key={x.id}
            role="radio"
            aria-checked={r === x.id}
            onClick={() => setR(x.id)}
            className={cn(
              "relative flex h-24 flex-col items-start justify-end border p-4 text-left transition-colors duration-500",
              r === x.id ? "border-ink text-ivory" : "border-ink/15 text-ink hover:border-ink/50",
              x.id === "try" && "col-span-2 sm:col-span-1",
            )}
          >
            {r === x.id && <motion.span layoutId="rhythm" className="absolute inset-0 bg-ink" transition={{ duration: 0.5, ease }} />}
            <span className="relative text-[15px] font-medium">{x.label}</span>
            <span className={cn("relative mt-1 text-xs", r === x.id ? "text-ivory/60" : "text-ink/50")}>{x.sub}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.article
            key={pick.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6, ease }}
            className="relative overflow-hidden bg-ink p-8 text-ivory md:p-12 lg:col-span-8"
          >
            <div className="flex flex-wrap items-center gap-3">
              <p className="eyebrow text-champagne">Our suggestion</p>
              {pick.badge && <span className="border border-champagne/50 px-2.5 py-1 eyebrow text-[10px]! text-glow">{pick.badge}</span>}
              {pick.soldOut && <span className="bg-ivory/10 px-2.5 py-1 eyebrow text-[10px]!">Sold out</span>}
            </div>
            <h3 className="display mt-6 text-4xl md:text-5xl">{pick.name}{pick.group === "membership" ? " Membership" : ""}</h3>
            <div className="mt-8 flex flex-wrap items-end gap-x-12 gap-y-6">
              <Price p={pick} />
              <dl className="grid grid-cols-2 gap-x-10 gap-y-1 pb-2 text-sm">
                <dt className="text-ivory/45">Classes</dt>
                <dd>{pick.credits === "unlimited" ? "Unlimited" : pick.credits}</dd>
                <dt className="text-ivory/45">Per class</dt>
                <dd>{pc}</dd>
                <dt className="text-ivory/45">Validity</dt>
                <dd>{pick.validity}</dd>
              </dl>
            </div>
            <p className="mt-8 max-w-xl leading-relaxed text-ivory/70">{rhythm.note}</p>
            <a
              href={booking.pricing}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-10 inline-flex h-13 items-center gap-3 bg-ivory px-7 eyebrow text-ink transition-colors hover:bg-glow"
            >
              {pick.soldOut ? "Check availability" : `Choose ${pick.name}`}
              <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span className="sr-only">(opens the studio&apos;s pricing page on {booking.provider} in a new tab)</span>
            </a>
            <span aria-hidden className="pointer-events-none absolute -right-6 -bottom-10 font-serif text-[14rem] italic leading-none text-ivory/[0.04]">
              {pick.credits === "unlimited" ? "∞" : pick.credits}
            </span>
          </motion.article>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.aside
            key={alt.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6, ease, delay: 0.08 }}
            className="flex flex-col border border-ink/15 p-8 lg:col-span-4"
          >
            <p className="eyebrow text-ink/50">Also consider</p>
            <h4 className="display mt-5 text-2xl">{alt.name}</h4>
            <div className="mt-5"><Price p={alt} size="sm" /></div>
            <p className="mt-4 text-sm leading-relaxed text-ink/60">{alt.headline}</p>
            <ul className="mt-6 space-y-2 text-sm text-ink/70">
              <li className="flex gap-2"><Check aria-hidden strokeWidth={1.25} className="mt-0.5 size-4 shrink-0 text-umber" /> {alt.validity}</li>
              {perClass(alt) && <li className="flex gap-2"><Check aria-hidden strokeWidth={1.25} className="mt-0.5 size-4 shrink-0 text-umber" /> {perClass(alt)} per class</li>}
            </ul>
          </motion.aside>
        </AnimatePresence>
      </div>
    </div>
  );
}
