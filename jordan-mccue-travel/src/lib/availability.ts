import { bookingRules } from "./config";
import { addDays, dayNumber, londonNow, toMinutes, toTime, weekday } from "./dates";
import { holdingStatuses, type JourneyType } from "./options";
import type { Availability, Block, Booking, DayHours, TransferInput, Window } from "./types";

type Rules = typeof bookingRules;

export const defaultHours: DayHours[] = Array.from({ length: 7 }, (_, weekday) => ({
  weekday,
  open: true,
  from: 4 * 60,
  to: 22 * 60,
}));

/** How long the vehicle is held for one leg of a journey. */
export function journeyMinutes(type: JourneyType, hours: number | null): number {
  return type === "chauffeur"
    ? (hours ?? 2) * 60 + bookingRules.chauffeurBufferMinutes
    : bookingRules.transferMinutes;
}

/** The time(s) a booking keeps the vehicle busy: two windows for a return transfer. */
export function bookingWindows(
  b: Pick<TransferInput, "journeyType" | "hours" | "date" | "time" | "returnDate" | "returnTime">,
): Window[] {
  const length = journeyMinutes(b.journeyType, b.hours);
  const leg = (date: string, time: string): Window => ({ date, from: toMinutes(time), to: toMinutes(time) + length });
  const legs = [leg(b.date, b.time)];
  if (b.journeyType === "return_transfer" && b.returnDate && b.returnTime) legs.push(leg(b.returnDate, b.returnTime));
  return legs;
}

export function overlaps(a: Window, b: Window): boolean {
  const aBase = dayNumber(a.date) * 1440;
  const bBase = dayNumber(b.date) * 1440;
  return aBase + a.from < bBase + b.to && bBase + b.from < aBase + a.to;
}

export function busyWindows(bookings: Booking[], blocks: Block[]): Window[] {
  return [
    ...bookings.filter((b) => holdingStatuses.includes(b.status)).flatMap(bookingWindows),
    ...blocks.map(({ date, from, to }) => ({ date, from, to })),
  ];
}

export type Slot = { time: string; available: boolean };

/** Every pickup time offered on a date, marked free or taken. Empty means closed that day. */
export function slotsFor(
  date: string,
  length: number,
  { hours, busy }: Availability,
  now = londonNow(),
  rules: Rules = bookingRules,
): Slot[] {
  const day = hours.find((h) => h.weekday === weekday(date));
  if (!day?.open) return [];
  const earliest = dayNumber(now.date) * 1440 + now.minutes + rules.minNoticeHours * 60;
  const lastDate = addDays(now.date, rules.maxDaysAhead);
  // Only nearby windows can clash, so skip the rest of the diary.
  const near = busy.filter((w) => Math.abs(dayNumber(w.date) - dayNumber(date)) <= 1);
  const slots: Slot[] = [];
  for (let m = day.from; m <= day.to && m < 1440; m += rules.slotMinutes) {
    const window = { date, from: m, to: m + length };
    slots.push({
      time: toTime(m),
      available:
        dayNumber(date) * 1440 + m >= earliest && date <= lastDate && !near.some((w) => overlaps(w, window)),
    });
  }
  return slots;
}

export type DayState = "available" | "limited" | "unavailable";

export function dayState(date: string, length: number, availability: Availability, now = londonNow()): DayState {
  const slots = slotsFor(date, length, availability, now);
  const free = slots.filter((s) => s.available).length;
  if (!free) return "unavailable";
  return free <= slots.length / 2 ? "limited" : "available";
}

export function isWindowFree(window: Window, busy: Window[]) {
  return !busy.some((w) => overlaps(w, window));
}

/** Frees part of a day, trimming or splitting any block that covers it. */
export function clearRange(blocks: Block[], range: Window, newId: () => string): Block[] {
  return blocks.flatMap((b) => {
    if (b.date !== range.date || b.to <= range.from || b.from >= range.to) return [b];
    const parts: Block[] = [];
    if (b.from < range.from) parts.push({ ...b, to: range.from });
    if (b.to > range.to) parts.push({ ...b, id: parts.length ? newId() : b.id, from: range.to });
    return parts;
  });
}
