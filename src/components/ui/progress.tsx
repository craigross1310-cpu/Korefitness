import { cn } from "@/lib/cn";

/** Capacity meter — fill proportion of a class. */
export function CapacityBar({ booked, capacity, className }: { booked: number; capacity: number; className?: string }) {
  const pct = Math.min(100, Math.round((booked / Math.max(capacity, 1)) * 100));
  const full = booked >= capacity;
  return (
    <div className={cn("h-1 w-full overflow-hidden rounded-full bg-bone", className)} role="meter" aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={booked} aria-label="Spaces booked">
      <div
        className={cn("h-full rounded-full transition-[width] duration-700 ease-out", full ? "bg-ink" : pct >= 75 ? "bg-graphite" : "bg-ash")}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
