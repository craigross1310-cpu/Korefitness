"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { bookingWindows, overlaps } from "@/lib/availability";
import { backend } from "@/lib/backend";
import { addDays, formatLong, today, toTime, weekday } from "@/lib/dates";
import { holdingStatuses } from "@/lib/options";
import type { Booking, DayHours, Window } from "@/lib/types";
import { MonthCalendar } from "../calendar";
import { smallButton } from "../ui";
import { useAdmin } from "./data";
import { Empty, PageTitle, Panel, StatusBadge } from "./parts";
import { BookingActions } from "./transfers";

type Leg = { booking: Booking; window: Window; back: boolean };
const chip = (s: string) => (s === "requested" ? "bg-gold-soft text-[#5f470f]" : s === "completed" ? "bg-[#ebe9e3] text-ink" : "bg-good-soft text-good");

export function AdminCalendar() {
  const { data } = useAdmin();
  const [date, setDate] = useState(today());
  const [month, setMonth] = useState(date.slice(0, 7));
  const legs = useMemo<Leg[]>(
    () => data.bookings.filter((b) => holdingStatuses.includes(b.status))
      .flatMap((booking) => bookingWindows(booking).map((window, i) => ({ booking, window, back: i > 0 })))
      .sort((a, b) => a.window.from - b.window.from),
    [data.bookings],
  );
  const isClosed = (d: string) =>
    data.blocks.some((b) => b.date === d && b.from === 0 && b.to === 1440) || !data.hours.find((h) => h.weekday === weekday(d))?.open;

  return (
    <>
      <PageTitle title="Calendar" text="Your bookings, and the times customers can choose from." />
      <div className="grid items-start gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Panel className="p-3 sm:p-5">
          <MonthCalendar month={month} onMonth={setMonth}>
            {(d) => {
              const day = legs.filter((l) => l.window.date === d);
              const closed = isClosed(d);
              const part = !closed && data.blocks.some((b) => b.date === d);
              return (
                <button type="button" onClick={() => setDate(d)} aria-pressed={d === date}
                  aria-label={`${formatLong(d)}${day.length ? `, ${day.length} booked` : ""}${closed ? ", unavailable" : part ? ", partly blocked" : ""}`}
                  className={clsx(
                    "flex h-16 w-full flex-col gap-1 overflow-hidden rounded-md border p-1.5 text-left align-top sm:h-24",
                    d === date ? "border-navy-900 shadow-[inset_0_0_0_1px_var(--color-navy-900)]" : "border-line hover:border-navy-700",
                    closed ? "bg-[repeating-linear-gradient(135deg,#f1eee7_0_6px,#e6e2d8_6px_12px)]" : "bg-white",
                    d < today() && "opacity-60",
                  )}>
                  <span className={clsx("grid size-6 place-items-center rounded-full text-[0.875rem] tabular-nums", d === today() ? "bg-navy-900 font-semibold text-white" : "text-navy-900")}>{Number(d.slice(8))}</span>
                  <span className="hidden gap-0.5 sm:grid">
                    {day.slice(0, 2).map((l) => <span key={`${l.booking.id}${l.back}`} className={clsx("truncate rounded-sm px-1.5 text-[0.75rem] font-medium leading-5", chip(l.booking.status))}>{toTime(l.window.from)}<span className="max-2xl:hidden"> {l.booking.fullName.split(" ")[0]}</span></span>)}
                    {part && day.length < 2 && <span className="px-1.5 text-[0.75rem] leading-5 text-muted">Part blocked</span>}
                  </span>
                  <span className="flex gap-1 sm:hidden">{day.map((l) => <span key={`${l.booking.id}${l.back}`} className={clsx("size-2 rounded-full", l.booking.status === "requested" ? "bg-gold-deep" : "bg-good")} />)}</span>
                </button>
              );
            }}
          </MonthCalendar>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.875rem] text-muted">
            <li className="flex items-center gap-2"><span className="size-3 rounded-full bg-gold-deep sm:rounded-sm sm:bg-gold-soft sm:ring-1 sm:ring-gold-deep/30" /> Requested</li>
            <li className="flex items-center gap-2"><span className="size-3 rounded-full bg-good sm:rounded-sm sm:bg-good-soft sm:ring-1 sm:ring-good/30" /> Confirmed</li>
            <li className="flex items-center gap-2"><span className="size-3 rounded-sm bg-[repeating-linear-gradient(135deg,#e6e2d8_0_2px,#b9b5ab_2px_4px)]" /> Unavailable</li>
          </ul>
        </Panel>
        <DayPanel key={date} date={date} legs={legs} />
      </div>
      <WeeklyHours />
    </>
  );
}

function DayPanel({ date, legs }: { date: string; legs: Leg[] }) {
  const { data, run, busy } = useAdmin();
  const [reason, setReason] = useState("");
  const block = async (from: number, to: number, message: string) => {
    if (await run(backend.blockTime({ date, from, to }, reason.trim()), message)) setReason("");
  };
  const hours = data.hours.find((h) => h.weekday === weekday(date))!;
  const blocks = data.blocks.filter((b) => b.date === date);
  const wholeDay = blocks.some((b) => b.from === 0 && b.to === 1440);
  const past = date < today();
  const day = legs.filter((l) => l.window.date === date);
  const start = Math.floor(Math.min(hours.from, ...blocks.filter((b) => b.from > 0).map((b) => b.from)) / 60) * 60;
  const cells = Array.from({ length: (1440 - start) / 30 }, (_, i) => start + i * 30);

  return (
    <Panel title={formatLong(date)}>
      {day.length > 0 && (
        <ul>
          {day.map(({ booking: b, window: w, back }) => (
            <li key={`${b.id}${back}`} className="grid gap-3 border-b border-line px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/admin/transfers/${b.id}`} className="font-semibold text-navy-900 underline-offset-4 hover:underline">{toTime(w.from)} {b.fullName}</Link>
                  <p className="text-[0.9375rem] text-muted">{back ? `Return: ${b.destination} to ${b.pickup}` : `${b.pickup} to ${b.destination}`}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
              {b.status === "requested" && <BookingActions booking={b} />}
            </li>
          ))}
        </ul>
      )}
      <div className="p-5">
        {!hours.open && <p className="mb-3 text-muted">You’re closed on this weekday. Change your weekly hours below to open it.</p>}
        {past ? <p className="text-muted">This day has passed.</p> : wholeDay ? (
          <>
            <p className="mb-3">Blocked all day{blocks[0].reason && <>: <strong className="font-semibold text-navy-900">{blocks[0].reason}</strong></>}. Customers can’t book it.</p>
            <button type="button" disabled={busy} className={smallButton("navy")} onClick={() => run(backend.clearTime({ date, from: 0, to: 1440 }), "Day opened")}>Open this day</button>
          </>
        ) : (
          <>
            <p className="font-semibold text-navy-900">Time slots</p>
            <p className="mb-3 text-[0.9375rem] text-muted">Tap a time to block it or open it again.</p>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 xl:grid-cols-5">
              {cells.map((from) => {
                const w = { date, from, to: from + 30 };
                const booked = legs.find((l) => overlaps(l.window, w));
                const blocked = blocks.find((b) => overlaps(b, w));
                return (
                  <button key={from} type="button" disabled={busy || !!booked} aria-pressed={booked ? undefined : !!blocked}
                    aria-label={`${toTime(from)}, ${booked ? `booked by ${booked.booking.fullName}` : blocked ? `blocked${blocked.reason && `: ${blocked.reason}`}` : "open"}`}
                    title={booked ? booked.booking.fullName : blocked?.reason || undefined}
                    onClick={() => (blocked ? run(backend.clearTime(w), `${toTime(from)} opened`) : block(from, from + 30, `${toTime(from)} blocked`))}
                    className={clsx(
                      "h-11 rounded-md border text-[0.9375rem] tabular-nums transition-colors",
                      booked ? clsx("border-transparent font-semibold", chip(booked.booking.status))
                        : blocked ? "border-transparent bg-[repeating-linear-gradient(135deg,#ece8df_0_6px,#dcd8cd_6px_12px)] text-ink"
                        : "border-line bg-white text-navy-900 hover:border-navy-900",
                    )}>
                    {toTime(from)}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <label htmlFor="reason" className="mb-1.5 block font-semibold text-navy-900">Reason <span className="font-normal text-muted">(optional, only you see it)</span></label>
              <input id="reason" className="field field-sm" maxLength={120} placeholder="Vehicle service, day off" value={reason} onChange={(e) => setReason(e.target.value)} />
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busy} className={smallButton("navy")} onClick={() => block(0, 1440, "Day blocked")}>Block the whole day</button>
                {blocks.length > 0 && <button type="button" disabled={busy} className={smallButton()} onClick={() => run(backend.clearTime({ date, from: 0, to: 1440 }), "Day opened")}>Clear all blocks</button>}
              </div>
              {day.length > 0 && <p className="mt-3 text-[0.9375rem] text-muted">Blocking a day stops new bookings. It doesn’t cancel the ones you already have.</p>}
            </div>
          </>
        )}
        {past && !day.length && <Empty>Nothing was booked.</Empty>}
      </div>
    </Panel>
  );
}

const monday = "2024-01-01";
function WeeklyHours() {
  const { data, run, busy } = useAdmin();
  const [draft, setDraft] = useState<DayHours[] | null>(null);
  const hours = draft ?? [...data.hours].sort((a, b) => a.weekday - b.weekday);
  const set = (weekdayIndex: number, p: Partial<DayHours>) => setDraft(hours.map((h) => (h.weekday === weekdayIndex ? { ...h, ...p } : h)));
  const wrong = hours.some((h) => h.open && h.to < h.from);
  const options = Array.from({ length: 48 }, (_, i) => i * 30);
  return (
    <details className="group mt-6 rounded-lg border border-line bg-white">
      <summary className="flex min-h-14 list-none items-center justify-between px-5 font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">Weekly hours <ChevronDown aria-hidden className="size-5 transition-transform group-open:rotate-180" /></summary>
      <div className="border-t border-line p-5">
        <p className="mb-4 text-muted">The first and last pickup times customers can choose on each day.</p>
        <ul className="max-w-xl">
          {hours.map((h) => {
            const name = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(new Date(`${addDays(monday, h.weekday)}T00:00:00Z`));
            return (
              <li key={h.weekday} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3 last:border-0">
                <label className="flex w-36 items-center gap-3 font-medium text-navy-900"><input type="checkbox" className="size-5 accent-navy-900" checked={h.open} onChange={(e) => set(h.weekday, { open: e.target.checked })} /> {name}</label>
                {h.open ? (
                  <span className="flex items-center gap-2">
                    {(["from", "to"] as const).map((k) => (
                      <span key={k} className="contents">
                        {k === "to" && <span className="text-muted">to</span>}
                        <select aria-label={`${name}, ${k === "from" ? "first" : "last"} pickup`} className="field field-sm !w-28" value={h[k]} onChange={(e) => set(h.weekday, { [k]: Number(e.target.value) })}>
                          {options.map((m) => <option key={m} value={m}>{toTime(m)}</option>)}
                        </select>
                      </span>
                    ))}
                  </span>
                ) : <span className="text-muted">Closed</span>}
              </li>
            );
          })}
        </ul>
        {wrong && <p role="alert" className="mt-3 font-medium text-bad">The last pickup needs to be after the first.</p>}
        <div className="mt-4 flex gap-2">
          <button type="button" disabled={!draft || wrong || busy} className={smallButton("navy")} onClick={async () => { if (draft && (await run(backend.saveHours(draft), "Weekly hours saved"))) setDraft(null); }}>Save hours</button>
          {draft && <button type="button" className={smallButton()} onClick={() => setDraft(null)}>Undo changes</button>}
        </div>
      </div>
    </details>
  );
}
