import { cn } from "@/lib/cn";

/** Numbered eyebrow with the carriage crosshair mark. */
export function SectionLabel({ index, children, className }: { index?: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-4 text-current/70", className)}>
      <span className="crosshair text-champagne" aria-hidden />
      {index && <span className="tabular-nums">{index}</span>}
      {index && <span className="h-px w-8 bg-current/30" aria-hidden />}
      <span>{children}</span>
    </p>
  );
}
