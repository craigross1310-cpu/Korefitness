import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "dark" | "ok" | "warn" | "bad" | "outline";

const tones: Record<Tone, string> = {
  neutral: "bg-bone text-graphite",
  dark: "bg-ink text-white",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  outline: "ring-1 ring-line text-mute bg-white",
};

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium leading-none tracking-wide",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

export function StatusDot({ tone = "neutral" }: { tone?: Tone }) {
  const color = { neutral: "bg-ash", dark: "bg-ink", ok: "bg-ok", warn: "bg-warn", bad: "bg-bad", outline: "bg-ash" }[tone];
  return <span className={cn("inline-block size-1.5 rounded-full", color)} />;
}
