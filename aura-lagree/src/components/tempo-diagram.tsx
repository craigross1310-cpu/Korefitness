"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Visual explanation of time under tension: the same distance travelled with
 * momentum (fast, then a pause) versus Lagree's slow, continuous tempo where
 * the muscle never gets a rest.
 */
export function TempoDiagram({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const [count, setCount] = useState(1);

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setInterval(() => setCount((c) => (c % 8) + 1), 1000);
    return () => clearInterval(t);
  }, [inView, reduce]);

  const line = tone === "dark" ? "bg-ivory/15" : "bg-ink/15";
  const muted = tone === "dark" ? "text-ivory/50" : "text-ink/50";
  const play = inView && !reduce;

  return (
    <div ref={ref} className="space-y-12" role="img" aria-label="Diagram comparing a fast repetition with rests against Lagree's slow, continuous tempo, where the muscle stays under tension for the whole movement.">
      {/* Momentum lane */}
      <div>
        <div className={cn("mb-4 flex items-baseline justify-between gap-4 eyebrow", muted)}>
          <span>Momentum</span>
          <span className="text-right">Rep · rest · repeat</span>
        </div>
        <div className={cn("relative h-px", line)}>
          <motion.span
            className={cn("absolute -top-[7px] size-[15px] rounded-full border", tone === "dark" ? "border-ivory/50" : "border-ink/50")}
            animate={play ? { left: ["0%", "96%", "96%", "0%", "0%"] } : { left: "0%" }}
            transition={{ duration: 8, times: [0, 0.08, 0.5, 0.58, 1], repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <div className="mt-4 flex gap-1" aria-hidden>
          {Array.from({ length: 8 }).map((_, i) => {
            const working = i === 0 || i === 4;
            return <span key={i} className={cn("h-1.5 flex-1 transition-colors duration-300", working ? (tone === "dark" ? "bg-ivory/45" : "bg-ink/45") : line)} />;
          })}
        </div>
        <p className={cn("mt-3 text-sm", muted)}>Tension spikes, then drops while you rest.</p>
      </div>

      {/* Lagree lane */}
      <div>
        <div className="mb-4 flex items-baseline justify-between eyebrow">
          <span className="text-champagne">Lagree tempo</span>
          <span className={muted}>
            <span className="tabular-nums">{play ? ((count - 1) % 4) + 1 : 4}</span> · {count <= 4 ? "out" : "back"}
          </span>
        </div>
        <div className={cn("relative h-px", line)}>
          <motion.span
            className="absolute inset-y-0 left-0 bg-champagne"
            animate={play ? { width: ["0%", "96%", "0%"] } : { width: "96%" }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.span
            className="absolute -top-[7px] size-[15px] rounded-full bg-champagne shadow-[0_0_24px_4px_rgba(201,169,120,0.45)]"
            animate={play ? { left: ["0%", "96%", "0%"] } : { left: "96%" }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <div className="mt-4 flex gap-1" aria-hidden>
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className={cn("h-1.5 flex-1 bg-champagne transition-opacity duration-300", play && i + 1 > count ? "opacity-35" : "opacity-100")} />
          ))}
        </div>
        <p className={cn("mt-3 text-sm", muted)}>Slow out, slow back. The muscle stays loaded the whole way.</p>
      </div>
    </div>
  );
}
