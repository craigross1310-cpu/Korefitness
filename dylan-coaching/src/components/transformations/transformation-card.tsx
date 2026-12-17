import Image from "next/image";
import { Check } from "lucide-react";
import type { Transformation } from "@/content/transformations";
import { cn } from "@/lib/cn";
import { BeforeAfter } from "./before-after";
import { PlaceholderFigure } from "./placeholder-figure";

/**
 * Reusable transformation profile. Add entries in
 * src/content/transformations.ts — this card renders whatever is provided:
 *  - real photo pairs get an interactive comparison slider
 *  - samples show neutral artwork and a clear "sample" label
 */
export function TransformationCard({
  item,
  index,
  tone = "dark",
}: {
  item: Transformation;
  index: number;
  tone?: "dark" | "light";
}) {
  const hasPhotos = Boolean(item.before && item.after);
  const label = item.name ?? `Client ${String(index + 1).padStart(2, "0")}`;
  const dark = tone === "dark";

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[1.5rem] border transition-colors duration-500",
        dark ? "border-cream/10 bg-graphite/60 text-cream hover:border-cream/25" : "border-ink/10 bg-paper text-ink hover:border-ink/25",
      )}
      aria-label={item.sample ? `${label} — sample profile` : `${label}'s transformation`}
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        {hasPhotos ? (
          <BeforeAfter
            before={item.before}
            after={item.after}
            label={`${label}: before and after`}
            className="absolute inset-0"
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
            hint={false}
          />
        ) : (
          <div className="absolute inset-0 grid grid-cols-2 gap-px bg-cream/10">
            {(["before", "after"] as const).map((stage) => (
              <div key={stage} className="relative overflow-hidden">
                {item[stage] ? (
                  <Image src={item[stage]!.src} alt={item[stage]!.alt} fill sizes="25vw" className="object-cover" />
                ) : (
                  <PlaceholderFigure stage={stage} showCaption={false} />
                )}
                <span
                  className={cn(
                    "absolute top-3 rounded-full px-2.5 py-1 text-[0.56rem] font-semibold tracking-[0.2em] uppercase",
                    stage === "before" ? "left-3 bg-ink/70 text-cream" : "right-3 bg-cream/90 text-ink",
                  )}
                >
                  {stage}
                </span>
              </div>
            ))}
          </div>
        )}
        {item.sample ? (
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-cream/15 bg-ink/75 px-3 py-1.5 text-[0.56rem] font-semibold tracking-[0.2em] whitespace-nowrap text-cream/80 uppercase backdrop-blur">
            Sample · awaiting client photos
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className={cn("eyebrow", dark ? "text-olive-light" : "text-olive")}>{item.goal}</span>
          {item.duration ? (
            <span className={cn("text-xs tabular-nums", dark ? "text-cream/50" : "text-ink/50")}>{item.duration}</span>
          ) : null}
        </div>
        <h3 className="font-display mt-3 text-3xl">{label}</h3>
        {item.programme ? <p className={cn("mt-1 text-sm", dark ? "text-cream/55" : "text-ink/55")}>{item.programme}</p> : null}

        {item.results?.length ? (
          <ul className="mt-5 space-y-2 text-sm">
            {item.results.map((r) => (
              <li key={r} className="flex gap-2.5">
                <Check className={cn("mt-0.5 size-4 shrink-0", dark ? "text-olive-light" : "text-olive")} aria-hidden />
                {r}
              </li>
            ))}
          </ul>
        ) : null}

        {item.story ? (
          <blockquote className={cn("mt-5 font-accent text-xl leading-snug", dark ? "text-cream/85" : "text-ink/85")}>
            “{item.story}”
          </blockquote>
        ) : null}

        {item.sample ? (
          <p className={cn("mt-4 text-sm leading-relaxed", dark ? "text-cream/45" : "text-ink/50")}>
            Sample profile. Approved photos, results and the client&apos;s own story will appear here.
          </p>
        ) : null}
      </div>
    </article>
  );
}
