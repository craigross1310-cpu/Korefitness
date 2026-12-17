import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { gallery } from "@/data/content";
import { studio } from "@/data/studio";
import { Reveal } from "./reveal";
import { cn } from "@/lib/cn";

// Asymmetric editorial grid: each tile has its own span and offset.
const layout = [
  "col-span-6 md:col-span-5 aspect-[4/5]",
  "col-span-6 md:col-span-4 aspect-[3/4] mt-12 md:mt-28",
  "col-span-6 md:col-span-3 aspect-[4/5] md:mt-10",
  "col-span-6 md:col-span-3 aspect-square mt-12 md:mt-0",
  "col-span-6 md:col-span-4 aspect-[4/5] md:-mt-16",
  "col-span-6 md:col-span-5 aspect-[4/3] mt-12 md:mt-8",
  "col-span-6 md:col-span-3 aspect-[4/5] md:col-start-3",
  "col-span-6 md:col-span-3 aspect-[4/5] mt-12 md:mt-20",
];

// Compact single row for teasers: four portrait tiles with a gentle stagger.
const strip = ["aspect-[4/5]", "aspect-[4/5] mt-10 md:mt-16", "aspect-[4/5] md:mt-6", "aspect-[4/5] mt-10 md:mt-20"];

export function InstagramGallery({ limit = 8, variant = "editorial" }: { limit?: number; variant?: "editorial" | "strip" }) {
  const isStrip = variant === "strip";
  return (
    <div className={cn("grid items-start gap-3 md:gap-5", isStrip ? "grid-cols-2 md:grid-cols-4" : "grid-cols-12")}>
      {gallery.slice(0, isStrip ? 4 : limit).map((g, i) => (
        <Reveal key={g.src} delay={(i % 4) * 0.08} className={cn("relative", isStrip ? strip[i] : layout[i % layout.length])}>
          <a
            href={studio.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group absolute inset-0 block overflow-hidden bg-char"
          >
            <Image
              src={g.src}
              alt={g.alt}
              fill
              sizes="(min-width: 768px) 33vw, 50vw"
              quality={70}
              className="object-cover transition-transform duration-[1.6s] ease-(--ease-aura) group-hover:scale-[1.06]"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/0 to-ink/0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-visible:opacity-100" />
            <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 translate-y-3 opacity-0 transition-all duration-700 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
              <span className="text-sm leading-snug text-ivory">{g.caption ?? studio.instagramHandle}</span>
              <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-5 shrink-0 text-ivory" />
            </span>
            <span className="sr-only">View on Instagram (opens in a new tab)</span>
          </a>
        </Reveal>
      ))}
    </div>
  );
}
