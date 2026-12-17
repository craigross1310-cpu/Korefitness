"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { reviewStats, testimonials } from "@/data/content";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

/** Editorial testimonial reel using verified client reviews from the studio's booking platform. */
export function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const t = testimonials[i];
  const go = (d: number) => setI((v) => (v + d + testimonials.length) % testimonials.length);

  useEffect(() => {
    if (paused || reduce) return;
    const id = setTimeout(() => go(1), 9000);
    return () => clearTimeout(id);
  }, [i, paused, reduce]);

  return (
    <div
      className="grid gap-14 lg:grid-cols-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <aside className="lg:col-span-3">
        <div className="flex items-center gap-1 text-champagne" aria-hidden>
          {Array.from({ length: 5 }).map((_, k) => (
            <Star key={k} className="size-4 fill-current" strokeWidth={0} />
          ))}
        </div>
        <p className="mt-6 text-7xl font-light leading-none tracking-tight md:text-8xl">{reviewStats.average}</p>
        <p className="mt-4 eyebrow text-ink/55">Average from {reviewStats.count} verified reviews</p>
        <p className="mt-2 text-sm text-ink/45">{reviewStats.source}</p>

        <div className="mt-12 hidden gap-3 lg:flex">
          <button type="button" onClick={() => go(-1)} className="flex size-13 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-ink hover:bg-ink hover:text-ivory" aria-label="Previous review">
            <ArrowLeft strokeWidth={1.25} className="size-5" />
          </button>
          <button type="button" onClick={() => go(1)} className="flex size-13 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-ink hover:bg-ink hover:text-ivory" aria-label="Next review">
            <ArrowRight strokeWidth={1.25} className="size-5" />
          </button>
        </div>
      </aside>

      <div className="lg:col-span-9">
        <div className="relative min-h-[26rem] md:min-h-[24rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.8, ease }}
            >
              <blockquote>
                <p className="serif-accent text-[2.4rem] leading-[1.02] md:text-[4.2rem]">&ldquo;{t.highlight}&rdquo;</p>
                <p className="mt-8 max-w-3xl text-lg leading-relaxed text-ink/70">{t.quote}</p>
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4 eyebrow">
                <span className="crosshair text-umber" aria-hidden />
                <span>{t.name}</span>
                <span className="text-ink/40">{t.date}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="mt-10 flex items-center gap-6">
          <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Choose a review">
            {testimonials.map((r, k) => (
              <button
                key={k}
                role="tab"
                aria-selected={k === i}
                aria-label={`Review from ${r.name}`}
                onClick={() => setI(k)}
                className="group relative h-6 flex-1"
              >
                <span className="absolute inset-x-0 top-1/2 h-px bg-ink/15" />
                <span
                  className={cn(
                    "absolute left-0 top-1/2 h-px bg-ink transition-[width] ease-linear",
                    k < i ? "w-full duration-0" : k === i ? (paused || reduce ? "w-full duration-300" : "w-full duration-[9000ms]") : "w-0 duration-0",
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex gap-2 lg:hidden">
            <button type="button" onClick={() => go(-1)} className="flex size-11 items-center justify-center rounded-full border border-ink/20" aria-label="Previous review">
              <ArrowLeft strokeWidth={1.25} className="size-4" />
            </button>
            <button type="button" onClick={() => go(1)} className="flex size-11 items-center justify-center rounded-full border border-ink/20" aria-label="Next review">
              <ArrowRight strokeWidth={1.25} className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
