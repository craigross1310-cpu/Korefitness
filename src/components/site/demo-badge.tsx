import Link from "next/link";
import { getTier, isDemo, TIER_INFO } from "@/lib/tier";

/** Slim strip shown only on demo deployments (DEMO_MODE=1). */
export function DemoBadge() {
  if (!isDemo()) return null;
  const info = TIER_INFO[getTier()];
  return (
    <div className="bg-ink text-white">
      <div className="mx-auto flex h-8 max-w-6xl items-center justify-between gap-3 px-5 text-[11px] sm:px-8">
        <p className="truncate">
          <span className="font-semibold uppercase tracking-[0.16em]">{info.name} package</span>
          <span className="hidden text-white/55 sm:inline"> · Demo with sample data — {info.summary}</span>
        </p>
        <Link href="/packages" className="shrink-0 font-medium text-white/80 underline-offset-4 hover:text-white hover:underline">
          Compare packages
        </Link>
      </div>
    </div>
  );
}
