import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";

type Tone = "info" | "ok" | "warn" | "bad";

const styles: Record<Tone, { box: string; Icon: typeof Info }> = {
  info: { box: "bg-white ring-line text-graphite", Icon: Info },
  ok: { box: "bg-ok-soft ring-ok/15 text-ok", Icon: CheckCircle2 },
  warn: { box: "bg-warn-soft ring-warn/15 text-warn", Icon: AlertTriangle },
  bad: { box: "bg-bad-soft ring-bad/15 text-bad", Icon: XCircle },
};

export function Notice({
  tone = "info",
  title,
  children,
  action,
  className,
}: {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const { box, Icon } = styles[tone];
  return (
    <div role={tone === "bad" ? "alert" : "status"} className={cn("flex gap-3 rounded-2xl px-4 py-3.5 ring-1 animate-fade-in", box, className)}>
      <Icon className="mt-0.5 size-[18px] shrink-0" strokeWidth={1.8} />
      <div className="min-w-0 flex-1 text-sm leading-relaxed">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && "mt-0.5", "opacity-90")}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}

export function FormMessage({ state }: { state: { ok: boolean; message?: string } | null }) {
  if (!state?.message) return null;
  return <Notice tone={state.ok ? "ok" : "bad"}>{state.message}</Notice>;
}
