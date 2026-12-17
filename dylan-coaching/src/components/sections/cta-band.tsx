import type { ReactNode } from "react";
import type { Photo as PhotoData } from "@/content/site";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Parallax } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";

type Action = { label: string; href: string; track?: string };

/**
 * Full-width closing call to action. Used at the end of every page with a
 * different headline, tone and (optionally) background photo.
 */
export function CtaBand({
  eyebrow,
  title,
  body,
  primary,
  secondary,
  photo,
  tone = "dark",
  location,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  primary: Action;
  secondary?: Action;
  photo?: PhotoData;
  tone?: "dark" | "olive";
  location: string;
  children?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "grain relative isolate overflow-hidden text-cream",
        tone === "olive" ? "bg-olive-deep" : "bg-ink",
      )}
    >
      {photo ? (
        <>
          <Parallax strength={16} className="-z-20">
            <Photo photo={photo} sizes="100vw" grade="mono" className="opacity-45" />
          </Parallax>
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
        </>
      ) : (
        <div aria-hidden className="hairline-grid absolute inset-0 -z-10 opacity-70" />
      )}

      <div className="container-x relative py-28 md:py-40">
        <div className="mx-auto max-w-5xl text-center">
          {eyebrow ? (
            <Reveal>
              <p className="eyebrow mb-8 text-olive-light">{eyebrow}</p>
            </Reveal>
          ) : null}
          <Reveal delay={80}>
            <h2 className="font-display text-display-lg text-balance">{title}</h2>
          </Reveal>
          {body ? (
            <Reveal delay={160}>
              <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-cream/70 text-pretty">{body}</p>
            </Reveal>
          ) : null}
          <Reveal delay={240} className="mt-12 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink
              href={primary.href}
              size="lg"
              variant={tone === "olive" ? "light" : "primary"}
              track={primary.track ?? "apply_for_coaching"}
              trackLocation={location}
            >
              {primary.label}
            </ButtonLink>
            {secondary ? (
              <ButtonLink
                href={secondary.href}
                size="lg"
                variant="outline-light"
                track={secondary.track}
                trackLocation={location}
              >
                {secondary.label}
              </ButtonLink>
            ) : null}
          </Reveal>
          {children}
        </div>
      </div>
    </section>
  );
}
