"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

export type IndexItem = { href: string; title: string; summary: string; kicker: string; image: string };

/** Editorial index list: hovering a row floats that row's photograph beside the cursor. */
export function HoverIndex({ items }: { items: IndexItem[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 140, damping: 22 });
  const sy = useSpring(y, { stiffness: 140, damping: 22 });

  return (
    <div
      className="relative"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onMouseLeave={() => setHover(null)}
    >
      <ul className="border-t border-ink/15">
        {items.map((c, i) => (
          <li key={c.href} className="border-b border-ink/15">
            <Link
              href={c.href}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              className="group grid grid-cols-12 items-center gap-4 py-7 md:py-10"
            >
              <span className="col-span-2 text-sm tabular-nums text-ink/40 md:col-span-1">0{i + 1}</span>
              <span className="col-span-10 md:col-span-6">
                <span className={cn("display block text-[2rem] transition-all duration-700 ease-(--ease-aura) md:text-6xl", hover !== null && hover !== i && "md:text-ink/25", "group-hover:md:translate-x-4")}>
                  {c.title}
                </span>
                <span className="mt-3 block text-ink/60 md:hidden">{c.summary}</span>
              </span>
              <span className="hidden text-ink/60 md:col-span-3 md:block">{c.summary}</span>
              <span className="col-span-12 flex items-center justify-between md:col-span-2 md:justify-end md:gap-6">
                <span className="eyebrow text-umber">{c.kicker}</span>
                <ArrowRight aria-hidden strokeWidth={1.25} className="size-5 transition-transform duration-500 group-hover:translate-x-1 md:hidden lg:block" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-10 hidden h-72 w-56 overflow-hidden md:block"
        style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
        animate={{ opacity: hover === null ? 0 : 1, scale: hover === null ? 0.85 : 1, rotate: hover === null ? -4 : 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {items.map((c, i) => (
          <Image
            key={c.href}
            src={c.image}
            alt=""
            fill
            sizes="224px"
            quality={70}
            className={cn("object-cover transition-opacity duration-500", hover === i ? "opacity-100" : "opacity-0")}
          />
        ))}
      </motion.div>
    </div>
  );
}
