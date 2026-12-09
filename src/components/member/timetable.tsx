"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarX2 } from "lucide-react";
import type { AccessState, TimetableSession } from "@/lib/data/member";
import { ClassCard } from "./class-card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/cn";
import { addDaysKey, isoWeekdayOfKey, weekdayName } from "@/lib/format";

type Props = {
  sessions: TimetableSession[];
  access: AccessState;
  todayKey: string;
  weekStarts: string[]; // Monday keys, e.g. [this week, next week]
  initialDay?: string;
};

const dayNum = (key: string) => Number(key.slice(8, 10));
const monthShort = (key: string) =>
  new Date(`${key}T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });

export function Timetable({ sessions, access, todayKey, weekStarts, initialDay }: Props) {
  const byDay = useMemo(() => {
    const m = new Map<string, TimetableSession[]>();
    for (const s of sessions) m.set(s.dateKey, [...(m.get(s.dateKey) ?? []), s]);
    return m;
  }, [sessions]);

  const firstUpcoming = useMemo(
    () => sessions.find((s) => s.dateKey >= todayKey && s.status === "scheduled" && new Date(s.endsAt).getTime() > Date.now())?.dateKey,
    [sessions, todayKey],
  );
  const startDay = initialDay ?? firstUpcoming ?? todayKey;
  const [week, setWeek] = useState(weekStarts[1] && startDay >= weekStarts[1] ? 1 : 0);
  const [day, setDay] = useState(startDay);

  const days = Array.from({ length: 7 }, (_, i) => addDaysKey(weekStarts[week], i));
  const selectWeek = (w: number) => {
    setWeek(w);
    const first = Array.from({ length: 7 }, (_, i) => addDaysKey(weekStarts[w], i)).find((k) => k >= todayKey && byDay.get(k)?.length);
    setDay(first ?? (w === 0 ? todayKey : weekStarts[w]));
  };

  const list = byDay.get(day) ?? [];
  const range = `${dayNum(days[0])} ${monthShort(days[0])} – ${dayNum(days[6])} ${monthShort(days[6])}`;

  return (
    <div>
      {/* Week switcher */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[15px] font-semibold tracking-tight">{week === 0 ? "This week" : "Next week"}</p>
          <p className="text-[13px] text-mute">{range}</p>
        </div>
        <div className="flex gap-1.5">
          <button aria-label="Previous week" disabled={week === 0} onClick={() => selectWeek(week - 1)} className="grid size-10 place-items-center rounded-full bg-white ring-1 ring-line transition hover:ring-sand disabled:opacity-35">
            <ChevronLeft className="size-4" />
          </button>
          <button aria-label="Next week" disabled={week >= weekStarts.length - 1} onClick={() => selectWeek(week + 1)} className="grid size-10 place-items-center rounded-full bg-white ring-1 ring-line transition hover:ring-sand disabled:opacity-35">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Mobile / tablet: day strip + list */}
      <div className="lg:hidden">
        <div role="tablist" aria-label="Choose a day" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
          {days.map((k) => {
            const selected = k === day;
            const items = byDay.get(k) ?? [];
            const mine = items.some((s) => s.myBookingId);
            const past = k < todayKey;
            return (
              <button
                key={k}
                role="tab"
                aria-selected={selected}
                onClick={() => setDay(k)}
                className={cn(
                  "relative flex min-w-[52px] flex-1 flex-col items-center rounded-2xl py-2.5 transition-all duration-200",
                  selected ? "bg-ink text-white shadow-lift" : "bg-white ring-1 ring-line",
                  past && !selected && "opacity-45",
                )}
              >
                <span className={cn("text-[11px] font-medium uppercase tracking-wider", selected ? "text-white/60" : "text-mute")}>
                  {weekdayName(isoWeekdayOfKey(k), "short")}
                </span>
                <span className="tabular mt-0.5 font-display text-lg font-semibold">{dayNum(k)}</span>
                <span className="mt-1 flex h-1.5 gap-0.5">
                  {mine ? (
                    <span className={cn("size-1.5 rounded-full", selected ? "bg-white" : "bg-ink")} />
                  ) : items.length ? (
                    <span className={cn("size-1 rounded-full", selected ? "bg-white/50" : "bg-sand")} />
                  ) : null}
                </span>
                {k === todayKey && <span className="sr-only">(today)</span>}
              </button>
            );
          })}
        </div>

        <div key={day} className="mt-5 space-y-3 animate-fade-up">
          <p className="eyebrow">{weekdayName(isoWeekdayOfKey(day))} {dayNum(day)} {monthShort(day)}{day === todayKey && " · Today"}</p>
          {list.length ? (
            list.map((s) => <ClassCard key={s.id} session={s} access={access} />)
          ) : (
            <EmptyState icon={CalendarX2} title="No classes this day" description="Rest, recover, and pick another day from the strip above." />
          )}
        </div>
      </div>

      {/* Desktop: full week grid */}
      <div className="hidden gap-3 lg:grid lg:grid-cols-7">
        {days.map((k) => {
          const items = byDay.get(k) ?? [];
          const isToday = k === todayKey;
          return (
            <section key={k} aria-label={weekdayName(isoWeekdayOfKey(k))} className={cn("min-w-0", k < todayKey && "opacity-55")}>
              <header className={cn("mb-3 rounded-xl px-3 py-2.5", isToday ? "bg-ink text-white" : "bg-white ring-1 ring-line")}>
                <p className={cn("text-[11px] font-medium uppercase tracking-wider", isToday ? "text-white/60" : "text-mute")}>
                  {weekdayName(isoWeekdayOfKey(k), "short")}{isToday && " · Today"}
                </p>
                <p className="tabular font-display text-lg font-semibold">{dayNum(k)} {monthShort(k)}</p>
              </header>
              <div className="space-y-2.5">
                {items.length ? (
                  items.map((s) => <ClassCard key={s.id} session={s} access={access} compact />)
                ) : (
                  <p className="rounded-xl border border-dashed border-sand/80 px-3 py-6 text-center text-[12px] text-ash">No classes</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
