import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

export function Avatar({ name, className, dark }: { name?: string | null; className?: string; dark?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold tracking-wide",
        dark ? "bg-white/10 text-white ring-1 ring-white/15" : "bg-bone text-graphite ring-1 ring-line",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
