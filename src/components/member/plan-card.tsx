import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { billingPeriod, describeAccess, formatMoney } from "@/lib/format";
import { cn } from "@/lib/cn";

type PlanLike = {
  name: string;
  tagline: string | null;
  price_pence: number;
  currency: string;
  features: string[];
  is_featured: boolean;
  access_all_classes: boolean;
  allowed_weekdays: number[];
  allowed_class_ids?: string[];
  sessions_per_week?: number | null;
  billing_interval: string;
  billing_interval_count?: number;
};

export function PlanCard({ plan, cta, current, highlight, classNames }: { plan: PlanLike; cta?: ReactNode; current?: boolean; highlight?: boolean; classNames?: Map<string, string> }) {
  const dark = plan.is_featured;
  return (
    <article
      className={cn(
        "relative flex flex-col overflow-hidden rounded-3xl p-6 transition-all duration-300 sm:p-7",
        dark ? "bg-charcoal text-white shadow-lift" : "bg-white ring-1 ring-line shadow-soft",
        highlight && !dark && "ring-2 ring-ink",
        highlight && dark && "ring-2 ring-white/40",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={cn("eyebrow", dark && "text-white/50")}>{plan.tagline ?? "Membership"}</p>
          <h3 className="mt-2 font-display text-[22px] font-semibold uppercase leading-tight">{plan.name}</h3>
        </div>
        {current ? (
          <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-medium", dark ? "bg-white text-ink" : "bg-ink text-white")}>Your plan</span>
        ) : plan.is_featured ? (
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white ring-1 ring-white/15">Most complete</span>
        ) : null}
      </div>

      <p className="mt-6 flex items-baseline gap-1">
        <span className="tabular font-display text-[44px] font-semibold leading-none">{formatMoney(plan.price_pence, plan.currency, { compact: true })}</span>
        <span className={cn("text-sm", dark ? "text-white/55" : "text-mute")}>/ {billingPeriod(plan)}</span>
      </p>
      <p className={cn("mt-2 text-[13px]", dark ? "text-white/55" : "text-mute")}>{describeAccess(plan, classNames)}</p>

      <ul className={cn("mt-6 flex-1 space-y-3 border-t pt-6", dark ? "border-white/10" : "border-line")}>
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-[14px]">
            <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", dark ? "bg-white text-ink" : "bg-ink text-white")}>
              <Check className="size-3" strokeWidth={3} />
            </span>
            {f}
          </li>
        ))}
      </ul>

      {cta && <div className="mt-7">{cta}</div>}
    </article>
  );
}
