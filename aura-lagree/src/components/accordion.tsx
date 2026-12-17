"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export type AccordionItem = { q: string; a: React.ReactNode[] | string[] };

/** Accessible disclosure list (button + region), one panel open at a time. */
export function Accordion({ items, tone = "dark", defaultOpen = -1 }: { items: AccordionItem[]; tone?: "dark" | "light"; defaultOpen?: number }) {
  const [open, setOpen] = useState(defaultOpen);
  const base = useId();
  return (
    <ul className={cn("border-t", tone === "dark" ? "border-ivory/12" : "border-ink/12")}>
      {items.map((item, i) => {
        const isOpen = open === i;
        const id = `${base}-${i}`;
        return (
          <li key={item.q} className={cn("border-b", tone === "dark" ? "border-ivory/12" : "border-ink/12")}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="group flex w-full items-center justify-between gap-6 py-6 text-left md:py-7"
              >
                <span className="text-lg leading-snug md:text-[1.35rem]">{item.q}</span>
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                    tone === "dark" ? "border-ivory/20 group-hover:border-champagne" : "border-ink/20 group-hover:border-umber",
                    isOpen && "rotate-45 bg-champagne border-champagne text-ink",
                  )}
                  aria-hidden
                >
                  <Plus strokeWidth={1.25} className="size-4" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={id}
                  role="region"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className={cn("max-w-2xl space-y-4 pb-8 leading-relaxed", tone === "dark" ? "text-ivory/70" : "text-ink/70")}>
                    {item.a.map((p, j) => (
                      <p key={j}>{p}</p>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
