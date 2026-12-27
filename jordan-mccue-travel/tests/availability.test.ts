import { describe, expect, it } from "vitest";
import { bookingWindows, busyWindows, clearRange, dayState, defaultHours, journeyMinutes, overlaps, slotsFor } from "@/lib/availability";
import { reseed } from "@/lib/backend/demo";
import { addDays, monthGrid, today, weekday } from "@/lib/dates";
import { seed } from "@/lib/demo/seed";
import { bookingIcs } from "@/lib/ics";
import { holdingStatuses } from "@/lib/options";
import type { Block } from "@/lib/types";

const now = { date: "2027-03-01", minutes: 9 * 60 };
const open = { hours: defaultHours, busy: [] };
const free = (date: string, a: Parameters<typeof slotsFor>[2], length = 150) => slotsFor(date, length, a, now).filter((s) => s.available).map((s) => s.time);

describe("availability", () => {
  it("offers every slot on an open day, within working hours", () => {
    const times = free("2027-03-10", open);
    expect(times[0]).toBe("04:00");
    expect(times.at(-1)).toBe("22:00");
  });
  it("enforces 12 hours’ notice and the booking horizon", () => {
    expect(free("2027-03-01", open)[0]).toBe("21:00");
    expect(free(addDays(now.date, 180), open).length).toBeGreaterThan(0);
    expect(free(addDays(now.date, 181), open)).toEqual([]);
  });
  it("removes times that would overlap a booking, but allows back-to-back", () => {
    const times = free("2027-03-10", { ...open, busy: [{ date: "2027-03-10", from: 600, to: 750 }] });
    expect(times).toContain("07:30");
    expect(times).not.toContain("08:00");
    expect(times).not.toContain("12:00");
    expect(times).toContain("12:30");
  });
  it("handles bookings that run past midnight", () => {
    const busy = [{ date: "2027-03-09", from: 21 * 60, to: 21 * 60 + 510 }]; // until 05:30
    expect(free("2027-03-10", { ...open, busy })[0]).toBe("05:30");
    expect(overlaps(busy[0], { date: "2027-03-10", from: 0, to: 60 })).toBe(true);
  });
  it("closes days that are blocked or switched off", () => {
    expect(dayState("2027-03-10", 150, { ...open, busy: [{ date: "2027-03-10", from: 0, to: 1440 }] }, now)).toBe("unavailable");
    const hours = defaultHours.map((h) => ({ ...h, open: h.weekday !== weekday("2027-03-10") }));
    expect(slotsFor("2027-03-10", 150, { hours, busy: [] }, now)).toEqual([]);
  });
  it("holds both legs of a return, and hours plus turnaround for a chauffeur", () => {
    const base = { hours: null, date: "2027-03-10", time: "09:00", returnDate: "2027-03-12", returnTime: "18:00" };
    expect(bookingWindows({ ...base, journeyType: "return_transfer" })).toHaveLength(2);
    expect(bookingWindows({ ...base, journeyType: "airport_dropoff" })).toHaveLength(1);
    expect(journeyMinutes("chauffeur", 6)).toBe(390);
  });
  it("splits a block when part of it is opened", () => {
    const blocks: Block[] = [{ id: "a", date: "2027-03-10", from: 0, to: 1440, reason: "Off" }];
    const out = clearRange(blocks, { date: "2027-03-10", from: 600, to: 660 }, () => "b");
    expect(out.map(({ id, from, to }) => [id, from, to])).toEqual([["a", 0, 600], ["b", 660, 1440]]);
  });
});

describe("dates", () => {
  it("builds month grids starting on Monday", () => {
    const grid = monthGrid("2027-02"); // 1 Feb 2027 is a Monday
    expect(grid).toHaveLength(28);
    expect(grid[0]).toBe("2027-02-01");
  });
  it("adds days across clock changes", () => expect(addDays("2027-03-27", 2)).toBe("2027-03-29"));
});

describe("sample data", () => {
  it("never double-books the vehicle, whatever day it is opened", () => {
    for (let i = 0; i < 7; i++) {
      const data = seed(addDays("2027-01-01", i));
      const holding = data.bookings.filter((b) => holdingStatuses.includes(b.status));
      const windows = holding.flatMap(bookingWindows).concat(data.blocks);
      windows.forEach((a, x) => windows.slice(x + 1).forEach((b) => expect(overlaps(a, b)).toBe(false)));
    }
  });
  it("only uses contact details that can’t be real", () => {
    const { enquiries, bookings, messages } = seed(today());
    for (const r of [...enquiries, ...bookings, ...messages]) {
      expect(r.email).toMatch(/@example\.com$/);
      expect(r.phone).toMatch(/^07700 900\d{3}$/);
      expect(r.isSample).toBe(true);
    }
  });
  it("refreshes daily without losing or clashing with what the viewer added", () => {
    const first = seed("2027-01-01");
    const mine = { ...first.bookings[0], id: "mine", isSample: false, date: "2027-01-06", time: "05:30" };
    const next = reseed("2027-01-02", { ...first, bookings: [mine, ...first.bookings] });
    expect(next.bookings.find((b) => b.id === "mine")).toBeTruthy();
    expect(next.bookings.filter((b) => b.date === "2027-01-06" && b.isSample && b.time === "05:30")).toEqual([]);
    const windows = busyWindows(next.bookings, []);
    windows.forEach((a, x) => windows.slice(x + 1).forEach((b) => expect(overlaps(a, b)).toBe(false)));
  });
});

describe("calendar file", () => {
  it("has one event per leg, valid line lengths and escaped text", () => {
    const booking = seed("2027-01-01").bookings.find((b) => b.journeyType === "return_transfer")!;
    const ics = bookingIcs({ ...booking, requirements: "Clubs, bags; and more" });
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics.replace(/\r\n /g, "")).toContain("Clubs\\, bags\\; and more");
    for (const line of ics.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
});
