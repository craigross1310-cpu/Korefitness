"use client";

import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { addMonths, formatLong, formatMonth, monthGrid, today } from "@/lib/dates";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Month header, weekday row and grid shared by every calendar in the platform. */
export function MonthCalendar({
  month, onMonth, min, max, children, className,
}: {
  month: string; onMonth: (m: string) => void; min?: string; max?: string;
  children: (date: string) => ReactNode; className?: string;
}) {
  const nav = "grid size-11 place-items-center rounded-md text-navy-900 hover:bg-navy-900/8 disabled:text-[#c4c1b9] disabled:hover:bg-transparent";
  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className={nav} aria-label="Previous month" disabled={!!min && month <= min.slice(0, 7)} onClick={() => onMonth(addMonths(month, -1))}>
          <ChevronLeft className="size-5" />
        </button>
        <p aria-live="polite" className="title text-xl text-navy-900">{formatMonth(month)}</p>
        <button type="button" className={nav} aria-label="Next month" disabled={!!max && month >= max.slice(0, 7)} onClick={() => onMonth(addMonths(month, 1))}>
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div aria-hidden className="grid grid-cols-7 text-center text-[0.8125rem] font-medium text-muted">
        {DAYS.map((d) => <span key={d} className="py-1.5">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {monthGrid(month).map((date, i) => (date ? <div key={date}>{children(date)}</div> : <span key={`pad${i}`} />))}
      </div>
    </div>
  );
}

/** Choose a departure date, then a return date, in one calendar. */
export function RangeCalendar({
  from, to, month, onMonth, onPick,
}: { from: string; to: string; month: string; onMonth: (m: string) => void; onPick: (date: string) => void }) {
  const now = today();
  return (
    <MonthCalendar month={month} onMonth={onMonth} min={now}>
      {(date) => {
        const past = date <= now;
        const end = date === from || date === to;
        const between = from && to && date > from && date < to;
        return (
          <button
            type="button"
            disabled={past}
            aria-pressed={end}
            aria-label={`${formatLong(date)}${date === from ? ", departure" : date === to ? ", return" : ""}`}
            onClick={() => onPick(date)}
            className={clsx(
              "grid h-12 w-full place-items-center rounded-md text-base tabular-nums transition-colors",
              past ? "text-[#b3b0a8]" : end ? "bg-navy-900 font-semibold text-white" : between ? "bg-gold-soft text-navy-900" : "text-navy-900 hover:bg-navy-900/8",
            )}
          >
            {Number(date.slice(8))}
          </button>
        );
      }}
    </MonthCalendar>
  );
}
