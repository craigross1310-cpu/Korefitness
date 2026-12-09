import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-2xl border border-dashed border-sand/80 bg-white/50 px-6 py-12 text-center", className)}>
      {Icon && (
        <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-bone text-graphite">
          <Icon className="size-5" strokeWidth={1.6} />
        </div>
      )}
      <p className="font-semibold tracking-tight">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-mute">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
