"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { animate, motionValue, useReducedMotion } from "motion/react";
import { MoveHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { PlaceholderFigure } from "./placeholder-figure";

type Img = { src: string; alt: string };

/**
 * Drag (or use the arrow keys) to compare a before and after photo.
 * Without photos it shows the neutral placeholder artwork.
 */
export function BeforeAfter({
  before,
  after,
  label = "Before and after comparison",
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  hint = true,
}: {
  before?: Img;
  after?: Img;
  label?: string;
  className?: string;
  sizes?: string;
  /** Play a short sweep the first time the slider scrolls into view. */
  hint?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const dragging = useRef(false);
  const touched = useRef(false);
  const reduce = useReducedMotion();

  const setFromClientX = useCallback((clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(100, Math.max(0, pct)));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!hint || reduce || !el || !("IntersectionObserver" in window)) return;
    let controls: ReturnType<typeof animate> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        if (touched.current) return;
        const mv = motionValue(50);
        mv.on("change", (v) => {
          if (!touched.current) setPos(v);
        });
        controls = animate(mv, [50, 32, 66, 50], { duration: 2.4, ease: "easeInOut", delay: 0.4 });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      controls?.stop();
    };
  }, [hint, reduce]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    touched.current = true;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromClientX(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) setFromClientX(e.clientX);
  };
  const stop = () => {
    dragging.current = false;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 4;
    const next =
      e.key === "ArrowLeft" ? pos - step : e.key === "ArrowRight" ? pos + step : e.key === "Home" ? 0 : e.key === "End" ? 100 : null;
    if (next === null) return;
    e.preventDefault();
    touched.current = true;
    setPos(Math.min(100, Math.max(0, next)));
  };

  return (
    <div
      ref={ref}
      className={cn("cursor-ew-resize touch-pan-y overflow-hidden select-none", className ?? "relative")}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      {/* After (underneath) */}
      <div className="absolute inset-0">
        {after ? (
          <Image src={after.src} alt={after.alt} fill sizes={sizes} className="object-cover" draggable={false} />
        ) : (
          <PlaceholderFigure stage="after" />
        )}
      </div>

      {/* Before (clipped on top) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before ? (
          <Image src={before.src} alt={before.alt} fill sizes={sizes} className="object-cover" draggable={false} />
        ) : (
          <PlaceholderFigure stage="before" />
        )}
      </div>

      <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-ink/70 px-3 py-1.5 text-[0.6rem] font-semibold tracking-[0.2em] text-cream uppercase backdrop-blur">
        Before
      </span>
      <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-cream/90 px-3 py-1.5 text-[0.6rem] font-semibold tracking-[0.2em] text-ink uppercase backdrop-blur">
        After
      </span>

      {/* Divider + handle */}
      <div className="pointer-events-none absolute inset-y-0 w-px bg-cream/80" style={{ left: `${pos}%` }}>
        <div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)}% before`}
          onKeyDown={onKeyDown}
          className="pointer-events-auto absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-cream/40 bg-ink/60 text-cream shadow-lg backdrop-blur-md transition-transform hover:scale-105"
        >
          <MoveHorizontal className="size-5" aria-hidden />
        </div>
      </div>
    </div>
  );
}
