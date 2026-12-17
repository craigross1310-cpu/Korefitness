"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { goals, transformations, type TransformationGoal } from "@/content/transformations";
import { cn } from "@/lib/cn";
import { TransformationCard } from "./transformation-card";

type Filter = "All" | TransformationGoal;

/** Filterable grid of transformation profiles. */
export function TransformationGallery() {
  const [filter, setFilter] = useState<Filter>("All");
  const filters: Filter[] = ["All", ...goals];
  const items = transformations
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => filter === "All" || item.goal === filter);

  return (
    <div>
      <div role="group" aria-label="Filter transformations by goal" className="-mx-1 flex flex-wrap gap-2">
        {filters.map((f) => {
          const active = f === filter;
          const count = f === "All" ? transformations.length : transformations.filter((t) => t.goal === f).length;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={cn(
                "inline-flex h-11 items-center gap-2.5 rounded-full border px-5 text-[0.7rem] font-semibold tracking-[0.16em] uppercase transition-colors duration-300",
                active ? "border-cream bg-cream text-ink" : "border-cream/15 text-cream/70 hover:border-cream/40 hover:text-cream",
              )}
            >
              {f}
              <span className={cn("tabular-nums", active ? "text-ink/45" : "text-cream/35")}>{count}</span>
            </button>
          );
        })}
      </div>

      <motion.ul layout className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map(({ item, index }) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <TransformationCard item={item} index={index} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
