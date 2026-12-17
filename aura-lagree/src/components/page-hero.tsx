import Image from "next/image";
import { RevealLines, Reveal } from "./reveal";
import { SectionLabel } from "./section-label";
import { cn } from "@/lib/cn";

/** Inner-page hero: oversized tracked headline set against a cropped studio photograph. */
export function PageHero({
  label,
  index,
  lines,
  intro,
  image,
  alt,
  imagePosition = "center",
  children,
  align = "bottom",
}: {
  label: string;
  index: string;
  lines: React.ReactNode[];
  intro?: React.ReactNode;
  image: string;
  alt: string;
  imagePosition?: string;
  children?: React.ReactNode;
  align?: "bottom" | "center";
}) {
  return (
    <section className={cn("relative isolate flex min-h-[88svh] overflow-hidden bg-ink grain", align === "bottom" ? "items-end" : "items-center")}>
      <div className="absolute inset-0 -z-10 animate-[heroZoom_18s_ease-out_both] motion-reduce:animate-none">
        <Image src={image} alt={alt} fill preload fetchPriority="high" sizes="100vw" quality={80} className="object-cover" style={{ objectPosition: imagePosition }} />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/70 to-transparent" />
      <div className="mx-auto w-full max-w-[1600px] px-5 pb-16 pt-36 md:px-10 md:pb-24">
        <Reveal y={12}>
          <SectionLabel index={index}>{label}</SectionLabel>
        </Reveal>
        <RevealLines immediate delay={0.15} as="h1" lines={lines} className="display mt-8 max-w-[15ch] text-[2.6rem] sm:text-6xl lg:text-[6.6rem]" />
        {intro && (
          <Reveal delay={0.5} className="mt-10 max-w-xl text-lg leading-relaxed text-ivory/75 md:text-xl">
            {intro}
          </Reveal>
        )}
        {children && <Reveal delay={0.65} className="mt-10">{children}</Reveal>}
      </div>
    </section>
  );
}
