"use client";

import clsx from "clsx";
import { useMemo, useState } from "react";
import { dayState, slotsFor } from "@/lib/availability";
import { bookingRules, isDemo } from "@/lib/config";
import { addDays, formatLong, toMinutes, today } from "@/lib/dates";
import type { Availability } from "@/lib/types";
import { MonthCalendar } from "../calendar";
import { FieldError } from "../ui";

const periods = [
  { name: "Early", from: 0, to: 9 * 60 },
  { name: "Daytime", from: 9 * 60, to: 17 * 60 },
  { name: "Evening", from: 17 * 60, to: 1440 },
];

/** Calendar of free days, then the free pickup times on the chosen day. */
export function SlotPicker({
  legend, availability, length, date, time, minDate, onPick, dateName, timeName, dateError, timeError,
}: {
  legend: string; availability: Availability; length: number; date: string; time: string; minDate?: string;
  onPick: (date: string, time: string) => void; dateName: string; timeName: string; dateError?: string; timeError?: string;
}) {
  const now = today();
  const [month, setMonth] = useState((date || minDate || now).slice(0, 7));
  const max = addDays(now, bookingRules.maxDaysAhead);
  const states = useMemo(() => new Map<string, ReturnType<typeof dayState>>(), [availability, length]); // eslint-disable-line react-hooks/exhaustive-deps
  const stateOf = (d: string) => {
    if (d < now || d > max || (minDate && d < minDate)) return "unavailable" as const;
    if (!states.has(d)) states.set(d, dayState(d, length, availability));
    return states.get(d)!;
  };
  const slots = date ? slotsFor(date, length, availability) : [];

  return (
    <fieldset>
      <legend className="title mb-3 text-2xl text-navy-900">{legend}</legend>
      <div id={`f-${dateName}`} tabIndex={-1} className="rounded-md border border-line bg-white p-3 outline-none sm:p-5">
        <MonthCalendar month={month} onMonth={setMonth} min={minDate ?? now} max={max}>
          {(d) => {
            const state = stateOf(d);
            const off = state === "unavailable";
            const chosen = d === date;
            return (
              <button
                type="button" disabled={off} aria-pressed={chosen}
                aria-label={`${formatLong(d)}, ${off ? "unavailable" : state === "limited" ? "limited times" : "available"}`}
                onClick={() => onPick(d, d === date ? time : "")}
                className={clsx(
                  "relative grid h-12 w-full place-items-center rounded-md tabular-nums transition-colors sm:h-13",
                  off ? "text-[#a5a29a] line-through decoration-1" : chosen ? "bg-navy-900 font-semibold text-white" : "bg-good-soft/70 font-medium text-navy-900 hover:bg-gold-soft",
                )}
              >
                {Number(d.slice(8))}
                {state === "limited" && <span aria-hidden className={clsx("absolute bottom-1.5 h-0.5 w-4 rounded-full", chosen ? "bg-gold" : "bg-gold-deep")} />}
              </button>
            );
          }}
        </MonthCalendar>
        <ul aria-hidden className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.875rem] text-muted">
          <li className="flex items-center gap-2"><span className="size-3.5 rounded-sm bg-good-soft ring-1 ring-good/25" /> Available</li>
          <li className="flex items-center gap-2"><span className="h-0.5 w-4 rounded-full bg-gold-deep" /> Fewer times left</li>
          <li className="flex items-center gap-2"><span className="line-through">12</span> Unavailable</li>
        </ul>
        {isDemo && <p className="mt-3 border-t border-line pt-3 text-[0.9375rem] text-muted"><strong className="font-semibold text-navy-900">Sample availability.</strong> These dates are for demonstration and aren’t a real diary.</p>}
      </div>
      <FieldError id={`e-${dateName}`}>{dateError}</FieldError>

      {date && (
        <div id={`f-${timeName}`} tabIndex={-1} className="mt-6 outline-none">
          <p aria-live="polite" className="font-semibold text-navy-900">Pickup times on {formatLong(date)}</p>
          <div className="mt-3 grid gap-4">
            {periods.map((p) => {
              const inPeriod = slots.filter((s) => { const m = toMinutes(s.time); return m >= p.from && m < p.to; });
              if (!inPeriod.length) return null;
              return (
                <div key={p.name}>
                  <p className="mb-1.5 text-[0.9375rem] text-muted">{p.name}</p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {inPeriod.map((s) => (
                      <button key={s.time} type="button" disabled={!s.available} aria-pressed={s.time === time} aria-label={`${s.time}${s.available ? "" : ", unavailable"}`}
                        onClick={() => onPick(date, s.time)}
                        className={clsx(
                          "h-11 rounded-md border tabular-nums transition-colors",
                          s.time === time ? "border-navy-900 bg-navy-900 font-semibold text-white"
                            : s.available ? "border-[#b9b5ab] bg-white text-navy-900 hover:border-navy-900" : "border-transparent text-[#a5a29a] line-through decoration-1",
                        )}>
                        {s.time}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <FieldError id={`e-${timeName}`}>{timeError}</FieldError>
        </div>
      )}
    </fieldset>
  );
}
