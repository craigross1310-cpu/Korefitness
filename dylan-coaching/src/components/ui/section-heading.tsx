import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";

/** Small numbered label used above section headings, e.g. "01 — Introduction". */
export function Eyebrow({ children, className, index }: { children: ReactNode; className?: string; index?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3", className)}>
      {index ? <span className="tabular-nums opacity-60">{index}</span> : null}
      {index ? <span aria-hidden className="h-px w-8 bg-current opacity-40" /> : null}
      <span>{children}</span>
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  index,
  title,
  lead,
  className,
  align = "left",
  as: Tag = "h2",
}: {
  eyebrow?: ReactNode;
  index?: string;
  title: ReactNode;
  lead?: ReactNode;
  className?: string;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", className)}>
      {eyebrow ? (
        <Reveal>
          <Eyebrow index={index} className={cn("mb-6", align === "center" && "justify-center")}>
            {eyebrow}
          </Eyebrow>
        </Reveal>
      ) : null}
      <Reveal delay={80}>
        <Tag className="font-display text-display-md text-balance">{title}</Tag>
      </Reveal>
      {lead ? (
        <Reveal delay={160}>
          <p className={cn("mt-6 max-w-xl text-lg leading-relaxed opacity-75 text-pretty", align === "center" && "mx-auto")}>
            {lead}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
