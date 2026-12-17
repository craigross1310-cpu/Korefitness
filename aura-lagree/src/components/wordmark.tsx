import { cn } from "@/lib/cn";

/** Typographic wordmark matching the stacked AURA / LAGREE wall lettering and logo. */
export function Wordmark({ className, studio = false }: { className?: string; studio?: boolean }) {
  return (
    <span className={cn("inline-flex flex-col items-center leading-none font-medium uppercase", className)}>
      <span className="tracking-[0.42em] pl-[0.42em]">Aura</span>
      <span className="mt-[0.28em] tracking-[0.42em] pl-[0.42em]">Lagree</span>
      {studio && <span className="mt-[0.5em] text-[0.42em] font-normal tracking-[0.5em] pl-[0.5em]">Studio</span>}
    </span>
  );
}
