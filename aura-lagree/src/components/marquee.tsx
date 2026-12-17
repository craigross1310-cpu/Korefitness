import { cn } from "@/lib/cn";

/** Slow typographic ticker. Duplicated content enables a seamless loop; hidden from screen readers. */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="px-8 md:px-12">{t}</span>
          <span className="crosshair text-champagne" />
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("relative flex overflow-hidden whitespace-nowrap", className)} aria-hidden>
      <div className="flex animate-marquee motion-reduce:animate-none">
        {row}
        {row}
      </div>
    </div>
  );
}
