"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

export type JourneyStep = { time: string; title: string; body: string; tip?: string };

/** Interactive timeline of a first visit: select a moment to read what happens. */
export function FirstClassJourney({ steps }: { steps: JourneyStep[] }) {
  const [active, setActive] = useState(0);
  const step = steps[active];
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <ol className="lg:col-span-5" aria-label="Your first class, step by step">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-current={active === i ? "step" : undefined}
              className="group grid w-full grid-cols-[3.5rem_1fr] items-center gap-4 border-b border-ink/10 py-5 text-left"
            >
              <span className={cn("text-sm tabular-nums transition-colors", active === i ? "text-umber" : "text-ink/35")}>{s.time}</span>
              <span className="flex items-center justify-between gap-4">
                <span className={cn("text-lg transition-colors duration-500 md:text-xl", active === i ? "text-ink" : "text-ink/45 group-hover:text-ink/80")}>{s.title}</span>
                <span className={cn("h-px bg-umber transition-all duration-700", active === i ? "w-10" : "w-0")} aria-hidden />
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="relative lg:col-span-7" aria-live="polite">
        <div className="sticky top-32 min-h-[22rem] bg-ink p-8 text-ivory md:p-12">
          <div className="mb-10 flex gap-1" aria-hidden>
            {steps.map((_, i) => (
              <span key={i} className={cn("h-0.5 flex-1 transition-colors duration-700", i <= active ? "bg-champagne" : "bg-ivory/15")} />
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.55, ease }}>
              <p className="eyebrow text-champagne">Step {String(active + 1).padStart(2, "0")} · {step.time}</p>
              <h3 className="display mt-5 text-3xl md:text-4xl">{step.title}</h3>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-ivory/75">{step.body}</p>
              {step.tip && (
                <p className="mt-8 flex max-w-lg gap-3 border-l border-champagne pl-4 text-sm leading-relaxed text-ivory/60">
                  {step.tip}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="mt-12 flex gap-3">
            <button
              type="button"
              disabled={active === 0}
              onClick={() => setActive((a) => a - 1)}
              className="h-11 border border-ivory/20 px-5 eyebrow transition-colors hover:border-ivory disabled:opacity-30"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={active === steps.length - 1}
              onClick={() => setActive((a) => a + 1)}
              className="h-11 bg-ivory px-5 eyebrow text-ink transition-colors hover:bg-glow disabled:opacity-30"
            >
              Next step
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
