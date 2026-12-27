import clsx from "clsx";
import { site } from "@/lib/config";

/** Placeholder wordmark until the real logo arrives: a route between two points. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5 whitespace-nowrap text-white sm:gap-3", className)}>
      <svg aria-hidden viewBox="6 14 52 36" className="h-7 w-9 shrink-0 max-[22rem]:hidden sm:w-10">
        <path d="M12 44C20 44 22 20 32 20s12 24 20 24" fill="none" stroke="var(--color-gold)" strokeWidth="2.5" />
        <circle cx="12" cy="44" r="4" fill="var(--color-gold)" />
        <circle cx="52" cy="44" r="4" fill="currentColor" />
      </svg>
      <span className="leading-none">
        <span className="title block text-[1.375rem]">{site.name}</span>
        <span className="mt-1 block text-[0.8125rem] text-white/75">{site.descriptor}</span>
      </span>
    </span>
  );
}
