import { cn } from "@/lib/cn";

/** Text wordmark: DYLAN | THE OG COACH. Swap for a logo file if Dylan has one. */
export function Wordmark({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <span className={cn("font-display leading-none tracking-[0.02em]", size === "lg" ? "text-5xl" : "text-[1.7rem]")}>
        Dylan
      </span>
      <span aria-hidden className={cn("w-px bg-current opacity-30", size === "lg" ? "h-10" : "h-7")} />
      <span
        className={cn(
          "font-semibold leading-[1.15] tracking-[0.24em] uppercase",
          size === "lg" ? "text-[0.8rem]" : "text-[0.56rem]",
        )}
      >
        The OG
        <br />
        Coach
      </span>
    </span>
  );
}
