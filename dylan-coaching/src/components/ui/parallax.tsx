"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";

/**
 * Moves its content slightly slower than the page for a subtle depth effect.
 * The child should be taller than the frame (we over-size it by `strength`).
 */
export function Parallax({
  children,
  strength = 12,
  className,
}: {
  children: ReactNode;
  /** Total travel as a percentage of the frame height. */
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength / 2}%`, `${strength / 2}%`]);

  return (
    <div ref={ref} className={cn("absolute inset-0 overflow-hidden", className)}>
      <motion.div
        className="absolute inset-x-0"
        style={{
          top: `-${strength / 2}%`,
          bottom: `-${strength / 2}%`,
          y: reduce ? 0 : y,
          willChange: reduce ? undefined : "transform",
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
