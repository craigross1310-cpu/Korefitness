import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/content/services";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";

/** Image cards linking to each coaching sub page. */
export function ServiceCards({
  location,
  exclude,
  staggered = true,
  className,
}: {
  location: string;
  /** Slug to leave out, e.g. the page you're on. */
  exclude?: string;
  staggered?: boolean;
  className?: string;
}) {
  const list = services.filter((s) => s.slug !== exclude);
  return (
    <ul className={cn("grid gap-5", list.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3", className)}>
      {list.map((s, i) => (
        <Reveal
          as="li"
          key={s.slug}
          delay={i * 120}
          className={staggered ? (i === 1 ? "md:mt-16" : i === 2 ? "md:mt-8" : "") : ""}
        >
          <Link
            href={`/coaching/${s.slug}`}
            data-track="service_card"
            data-track-location={`${location}_${s.slug}`}
            className="group relative block aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-graphite text-cream"
          >
            <Photo
              photo={s.photo}
              sizes="(min-width: 768px) 33vw, 100vw"
              grade={s.slug === "nutrition" ? "muted" : "mono"}
              imgClassName="transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.06]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent transition-opacity duration-700 group-hover:opacity-80"
            />
            <div className="absolute inset-x-0 top-0 flex items-start justify-between p-6">
              <span className="font-display text-5xl text-cream/25">{s.number}</span>
              <span className="grid size-11 place-items-center rounded-full border border-cream/25 transition-all duration-500 ease-out-expo group-hover:rotate-45 group-hover:border-olive-light group-hover:bg-olive-light group-hover:text-ink">
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
              <h3 className="font-display text-[clamp(1.8rem,2.6vw,2.4rem)] leading-[0.95]">{s.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-cream/70">{s.short}</p>
            </div>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}
