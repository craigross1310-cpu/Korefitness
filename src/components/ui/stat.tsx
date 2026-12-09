import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function StatCard({
  label,
  value,
  hint,
  className,
  dark,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl p-5 ring-1",
        dark ? "bg-charcoal text-white ring-white/5" : "bg-white ring-line shadow-soft",
        className,
      )}
    >
      <p className={cn("eyebrow", dark && "text-white/55")}>{label}</p>
      <p className="tabular mt-3 font-display text-[28px] font-semibold leading-none">{value}</p>
      {hint && <p className={cn("mt-2 text-[13px]", dark ? "text-white/55" : "text-mute")}>{hint}</p>}
    </div>
  );
}
