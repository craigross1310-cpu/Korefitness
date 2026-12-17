"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type ExperienceItem = { title: string; body: string; image: string; alt: string; stat?: string };

function Item({ item, index, onActive, active }: { item: ExperienceItem; index: number; onActive: (i: number) => void; active: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);
  return (
    <li ref={ref} className="flex min-h-[55svh] flex-col justify-center py-10 lg:min-h-[70svh]">
      {/* Mobile image */}
      <div className="relative mb-8 aspect-[4/3] overflow-hidden lg:hidden">
        <Image src={item.image} alt={item.alt} fill sizes="100vw" quality={70} className="object-cover" />
      </div>
      <p className={cn("eyebrow transition-colors duration-700", active ? "text-champagne" : "text-ivory/30")}>
        {String(index + 1).padStart(2, "0")}
        {item.stat && <span className="ml-4 text-ivory/50">{item.stat}</span>}
      </p>
      <h3 className={cn("display mt-5 text-3xl transition-colors duration-700 md:text-[2.75rem]", active ? "text-ivory" : "text-ivory/25")}>{item.title}</h3>
      <p className={cn("mt-6 max-w-md text-lg leading-relaxed transition-colors duration-700", active ? "text-ivory/70" : "text-ivory/20")}>{item.body}</p>
    </li>
  );
}

/** Scroll-linked storytelling: a sticky photograph swaps as each part of the experience scrolls into focus. */
export function ExperienceScroller({ items }: { items: ExperienceItem[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-20">
      <div className="hidden lg:col-span-6 lg:block">
        <div className="sticky top-28 h-[calc(100svh-9rem)] overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.div
              key={active}
              className="absolute inset-0"
              initial={{ clipPath: "inset(100% 0 0 0)" }}
              animate={{ clipPath: "inset(0% 0 0 0)" }}
              exit={{ opacity: 0.6 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div className="absolute inset-0" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}>
                <Image src={items[active].image} alt={items[active].alt} fill sizes="50vw" quality={80} className="object-cover" />
              </motion.div>
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-6" aria-hidden>
            {items.map((_, i) => (
              <span key={i} className={cn("h-0.5 flex-1 transition-colors duration-700", i === active ? "bg-ivory" : "bg-ivory/25")} />
            ))}
          </div>
        </div>
      </div>
      <ol className="lg:col-span-6">
        {items.map((item, i) => (
          <Item key={item.title} item={item} index={i} onActive={setActive} active={i === active} />
        ))}
      </ol>
    </div>
  );
}
