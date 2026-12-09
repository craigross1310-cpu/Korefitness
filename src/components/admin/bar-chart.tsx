"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";

const axisMoney = (pence: number) => {
  const pounds = pence / 100;
  return pounds >= 1000 ? `£${(pounds / 1000).toFixed(pounds % 1000 === 0 ? 0 : 1)}k` : `£${pounds}`;
};

/**
 * Single-series vertical bar chart (one hue — magnitude only, so no legend).
 * Thin bars with 4px rounded data-ends on a shared baseline, a recessive
 * grid, the latest value direct-labelled, and a hover tooltip per bar.
 */
export function ColumnChart({
  data,
  unit,
  money = false,
  height = 180,
}: {
  data: { label: string; sublabel?: string; value: number }[];
  /** Serialisable so a Server Component can pass it: e.g. { one: "booking", other: "bookings" }. */
  unit?: { one: string; other: string };
  /** Values are pence; labels show pounds. */
  money?: boolean;
  height?: number;
}) {
  const label = (v: number) => (money ? formatMoney(v, "gbp", { compact: true }) : unit ? `${v} ${v === 1 ? unit.one : unit.other}` : String(v));
  const short = (v: number) => (money ? axisMoney(v) : String(v));
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);

  return (
    <figure className="relative">
      <div className="flex gap-3">
        {/* y-axis */}
        <div className={cn("relative shrink-0 text-right", money ? "w-10" : "w-7")} style={{ height }} aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="tabular absolute right-0 -translate-y-1/2 text-[11px] text-ash" style={{ bottom: `${(t / top) * 100}%`, transform: "translateY(50%)" }}>{short(t)}</span>
          ))}
        </div>
        <div className="relative flex-1">
          {/* grid */}
          <div className="absolute inset-x-0 top-0" style={{ height }} aria-hidden>
            {ticks.map((t) => (
              <div key={t} className={cn("absolute inset-x-0 border-t", t === 0 ? "border-sand" : "border-line/70 border-dashed")} style={{ bottom: `${(t / top) * 100}%` }} />
            ))}
          </div>
          {/* bars */}
          <div className="relative flex items-end gap-2" style={{ height }} role="list">
            {data.map((d, i) => {
              const last = i === data.length - 1;
              const h = (d.value / top) * 100;
              return (
                <div
                  key={d.label}
                  role="listitem"
                  aria-label={`${d.label}: ${label(d.value)}`}
                  tabIndex={0}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="group relative flex h-full flex-1 cursor-default items-end justify-center outline-none"
                >
                  <div
                    className={cn(
                      "w-full max-w-7 rounded-t-[4px] transition-colors duration-200",
                      last ? "bg-ink" : hover === i ? "bg-graphite" : "bg-ash/60",
                    )}
                    style={{ height: `${Math.max(h, d.value > 0 ? 1.5 : 0)}%` }}
                  />
                  {last && hover === null && (
                    <span className="tabular absolute -translate-y-1.5 whitespace-nowrap text-[11px] font-semibold" style={{ bottom: `${h}%` }}>{money ? label(d.value) : d.value}</span>
                  )}
                  {hover === i && (
                    <div className="pointer-events-none absolute z-10 -translate-y-2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[11px] text-white shadow-lift" style={{ bottom: `${h}%` }}>
                      <p className="text-white/60">{d.sublabel ?? d.label}</p>
                      <p className="tabular font-semibold">{label(d.value)}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {/* x labels */}
          <div className="mt-2 flex gap-2" aria-hidden>
            {data.map((d) => (
              <span key={d.label} className="flex-1 truncate text-center text-[11px] text-mute">{d.label}</span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}

function niceStep(max: number) {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(Math.max(raw, 1)));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

/** Horizontal bars for a part-of-whole breakdown, labelled directly. */
export function BreakdownBars({ rows, format }: { rows: { label: string; value: number; hint?: string }[]; format?: (v: number) => string }) {
  const total = rows.reduce((s, r) => s + r.value, 0);
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
            <span className="font-medium">{r.label}{r.hint && <span className="ml-2 font-normal text-mute">{r.hint}</span>}</span>
            <span className="tabular text-mute"><span className="font-semibold text-ink">{format ? format(r.value) : r.value}</span>{total > 0 && ` · ${Math.round((r.value / total) * 100)}%`}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-bone">
            <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
