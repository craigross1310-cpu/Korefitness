"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { whoFor } from "@/content/pages";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";

/** Interactive "Who is coaching for?" list with a detail panel. */
export function WhoFor() {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const current = whoFor[active]!;
  // Only mount the photos for the layout in use (inline on mobile, panel on desktop).
  const [desktop, setDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <ul className="lg:col-span-6">
        {whoFor.map((item, i) => {
          const open = i === active;
          return (
            <li key={item.key} className="border-b border-cream/10 first:border-t">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${baseId}-${i}`}
                onClick={() => setActive(i)}
                onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setActive(i)}
                className="group flex w-full items-center gap-5 py-6 text-left md:py-7"
              >
                <span className={cn("eyebrow w-8 tabular-nums transition-colors", open ? "text-olive-light" : "text-cream/35")}>
                  0{i + 1}
                </span>
                <span
                  className={cn(
                    "font-display flex-1 text-[clamp(1.5rem,3vw,2.4rem)] leading-none transition-colors duration-300",
                    open ? "text-cream" : "text-cream/45 group-hover:text-cream/80",
                  )}
                >
                  {item.label}
                </span>
                <Plus
                  aria-hidden
                  className={cn(
                    "size-5 shrink-0 transition-transform duration-500 ease-out-expo",
                    open ? "rotate-45 text-olive-light" : "text-cream/40",
                  )}
                />
              </button>

              {/* Inline detail on small screens */}
              <div id={`${baseId}-${i}`} className="lg:hidden">
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-8">
                        <div className="relative mb-6 aspect-[16/10] overflow-hidden rounded-2xl">
                          {desktop === false ? <Photo photo={item.photo} sizes="100vw" grade="mono" /> : null}
                        </div>
                        <p className="font-accent text-3xl leading-tight text-cream">{item.title}</p>
                        <p className="mt-3 leading-relaxed text-cream/65">{item.body}</p>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Sticky detail panel on large screens */}
      <div className="hidden lg:col-span-6 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-graphite">
            <AnimatePresence initial={false}>
              <motion.div
                key={current.key}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              >
                {desktop ? <Photo photo={current.photo} sizes="45vw" grade="mono" /> : null}
              </motion.div>
            </AnimatePresence>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-10" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.key}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="font-accent text-4xl leading-tight text-cream">{current.title}</p>
                  <p className="mt-4 max-w-md leading-relaxed text-cream/70">{current.body}</p>
                </motion.div>
              </AnimatePresence>
              <ButtonLink href="/apply" className="mt-8" track="who_for_apply" trackLocation="coaching_who_for">
                Sound like you? Apply
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
