/**
 * Dates are plain "YYYY-MM-DD" strings and times are "HH:MM", always meaning
 * UK local time. That keeps bookings on the right day whatever the visitor's
 * own time zone is.
 */
const TZ = "Europe/London";

export function londonNow(now = new Date()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export const today = () => londonNow().date;

const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);
const DAY = 86_400_000;

/** Whole days since 1970, used to compare times that cross midnight. */
export const dayNumber = (date: string) => Math.round(toUtc(date).getTime() / DAY);

export function addDays(date: string, days: number): string {
  return new Date(toUtc(date).getTime() + days * DAY).toISOString().slice(0, 10);
}

/** 0 = Monday … 6 = Sunday */
export const weekday = (date: string) => (toUtc(date).getUTCDay() + 6) % 7;

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

/** Six-week-or-less grid for a "YYYY-MM" month, Monday first; null pads the edges. */
export function monthGrid(month: string): (string | null)[] {
  const first = `${month}-01`;
  const count = dayNumber(`${addMonths(month, 1)}-01`) - dayNumber(first);
  const cells: (string | null)[] = Array(weekday(first)).fill(null);
  for (let i = 0; i < count; i++) cells.push(addDays(first, i));
  while (cells.length % 7) cells.push(null);
  return cells;
}

export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
export const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
const long = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const medium = fmt({ weekday: "short", day: "numeric", month: "short", year: "numeric" });
const short = fmt({ day: "numeric", month: "short" });
const monthF = fmt({ month: "long", year: "numeric" });

export const formatLong = (d: string) => long.format(toUtc(d));
export const formatDate = (d: string) => medium.format(toUtc(d));
export const formatShort = (d: string) => short.format(toUtc(d));
export const formatMonth = (m: string) => monthF.format(toUtc(`${m}-01`));

export function formatTimestamp(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

export function timeAgo(iso: string, now = Date.now()) {
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}
