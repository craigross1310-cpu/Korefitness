import { cn } from "@/lib/cn";

/** Slow, decorative ticker of short phrases. Paused for reduced-motion users. */
export function Marquee({ items, className }: { items: readonly string[]; className?: string }) {
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span className="font-display px-6 text-[clamp(1.6rem,3.4vw,2.8rem)] leading-none whitespace-nowrap md:px-10">{item}</span>
          <span aria-hidden className="size-2 rotate-45 bg-current opacity-50" />
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("relative flex overflow-hidden py-6 select-none", className)}>
      <p className="sr-only">{items.join(" ")}</p>
      <div aria-hidden className="animate-marquee flex w-max">
        {row}
        {row}
        {row}
        {row}
      </div>
    </div>
  );
}
