import type { AdminData, Block, Booking, DayHours, Enquiry, Message, Note } from "../types";

/* Converts between database rows (snake_case) and the app's own types. */
/* eslint-disable @typescript-eslint/no-explicit-any */
export type Row = Record<string, any>;

const camel = (row: Row): Row =>
  Object.fromEntries(Object.entries(row).map(([k, v]) => [k.replace(/_(\w)/g, (_, c) => c.toUpperCase()), v]));

export const snake = (value: Row): Row =>
  Object.fromEntries(
    // Empty strings become null so optional dates and times are accepted.
    Object.entries(value).map(([k, v]) => [k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`), v === "" ? null : v]),
  );

const hhmm = (t: string | null) => (t ? t.slice(0, 5) : "");
const notes = (rows: Row[] | undefined): Note[] =>
  (rows ?? [])
    .map((n) => ({ id: n.id, body: n.body, createdAt: n.created_at }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const base = (row: Row) => ({ ...camel(row), email: row.customers.email, isSample: false });

export const toEnquiry = (row: Row) => ({ ...base(row), notes: notes(row.internal_notes) }) as unknown as Enquiry;

export const toBooking = (row: Row) =>
  ({
    ...base(row),
    date: row.travel_date,
    time: hhmm(row.pickup_time),
    returnDate: row.return_date ?? "",
    returnTime: hhmm(row.return_time),
    notes: notes(row.internal_notes),
  }) as unknown as Booking;

export const toMessage = (row: Row) => base(row) as unknown as Message;

export const toBlock = (r: Row): Block => ({
  id: r.id,
  date: r.on_date,
  from: r.from_minutes,
  to: r.to_minutes,
  reason: r.reason,
});
export const toHours = (r: Row): DayHours => ({
  weekday: r.weekday,
  open: r.is_open,
  from: r.from_minutes,
  to: r.to_minutes,
});

export const toAdminData = (e: Row[], b: Row[], m: Row[], x: Row[], h: Row[]): AdminData => ({
  enquiries: e.map(toEnquiry),
  bookings: b.map(toBooking),
  messages: m.map(toMessage),
  blocks: x.map(toBlock),
  hours: h.map(toHours),
});
