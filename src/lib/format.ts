export const TZ = "Europe/London";

export const WEEKDAYS = [
  { iso: 1, short: "Mon", long: "Monday" },
  { iso: 2, short: "Tue", long: "Tuesday" },
  { iso: 3, short: "Wed", long: "Wednesday" },
  { iso: 4, short: "Thu", long: "Thursday" },
  { iso: 5, short: "Fri", long: "Friday" },
  { iso: 6, short: "Sat", long: "Saturday" },
  { iso: 7, short: "Sun", long: "Sunday" },
] as const;

export const weekdayName = (iso: number, style: "short" | "long" = "long") =>
  WEEKDAYS.find((d) => d.iso === iso)?.[style] ?? "";

export function formatMoney(pence: number | null | undefined, currency = "gbp", opts: { compact?: boolean } = {}) {
  const value = (pence ?? 0) / 100;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: opts.compact && Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...o });

export const formatTime = (d: string | Date) => fmt({ hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(d));
export const formatDayLong = (d: string | Date) => fmt({ weekday: "long", day: "numeric", month: "long" }).format(new Date(d));
export const formatDayShort = (d: string | Date) => fmt({ weekday: "short", day: "numeric", month: "short" }).format(new Date(d));
export const formatDate = (d: string | Date) => fmt({ day: "numeric", month: "short", year: "numeric" }).format(new Date(d));
export const formatDateTime = (d: string | Date) =>
  fmt({ day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(d));

/** YYYY-MM-DD for a moment, in London time. */
export function londonDateKey(d: string | Date = new Date()) {
  const parts = fmt({ year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(d));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** ISO weekday (1 = Monday) of a moment, in London time. */
export function londonIsoWeekday(d: string | Date = new Date()) {
  const short = fmt({ weekday: "short" }).format(new Date(d));
  return WEEKDAYS.find((w) => w.short === short)?.iso ?? 1;
}

/** Add days to a YYYY-MM-DD key (calendar arithmetic, DST-safe). */
export function addDaysKey(key: string, days: number) {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/** ISO weekday for a YYYY-MM-DD key. */
export function isoWeekdayOfKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const js = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return js === 0 ? 7 : js;
}

/** Monday (YYYY-MM-DD) of the week containing a date key. */
export function weekStartOfKey(key: string) {
  return addDaysKey(key, 1 - isoWeekdayOfKey(key));
}

/** Converts a London wall-clock date + time into a UTC ISO string. */
export function londonToUtcIso(dateKey: string, time: string) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  // Start from the UTC interpretation and correct by London's offset at that moment.
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const offset = londonOffsetMinutes(new Date(guess));
  let ts = guess - offset * 60_000;
  const offset2 = londonOffsetMinutes(new Date(ts));
  if (offset2 !== offset) ts = guess - offset2 * 60_000;
  return new Date(ts).toISOString();
}

function londonOffsetMinutes(d: Date) {
  const parts = fmt({ year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((asUtc - d.getTime()) / 60_000);
}

export const trimTime = (t: string) => t.slice(0, 5);

export function initials(name: string | null | undefined, fallback = "K") {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function firstName(name: string | null | undefined) {
  return (name ?? "").trim().split(/\s+/)[0] || "there";
}

type AccessPlan = {
  access_all_classes: boolean;
  allowed_weekdays: number[];
  allowed_class_ids?: string[] | null;
  sessions_per_week?: number | null;
};

/** Plain-English summary of what a membership can book. */
export function describeAccess(plan: AccessPlan, classNames?: Map<string, string>) {
  const limit = plan.sessions_per_week ? `Any ${plan.sessions_per_week} session${plan.sessions_per_week === 1 ? "" : "s"} a week` : null;
  if (plan.access_all_classes) return limit ?? "Every session in the timetable";
  const parts: string[] = [];
  if (limit) parts.push(limit);
  const ids = plan.allowed_class_ids ?? [];
  if (ids.length) {
    const names = ids.map((id) => classNames?.get(id)).filter((n): n is string => Boolean(n));
    parts.push(names.length ? names.join(" & ") : "Selected class types");
  }
  const days = [...plan.allowed_weekdays].sort();
  if (days.length && days.length < 7) parts.push(days.map((d) => weekdayName(d, "short")).join(" · "));
  if (!days.length) return "No classes";
  return parts.length ? parts.join(" · ") : "Every session in the timetable";
}

type BillingPlan = { billing_interval: string; billing_interval_count?: number | null };

/** "4 weeks", "month", "year", "2 months"… */
export function billingPeriod(plan: BillingPlan) {
  const n = plan.billing_interval_count ?? 1;
  const unit = plan.billing_interval === "week" ? "week" : plan.billing_interval === "year" ? "year" : "month";
  return n === 1 ? unit : `${n} ${unit}s`;
}

/** "every 4 weeks", "monthly", "yearly". */
export function billingAdverb(plan: BillingPlan) {
  const n = plan.billing_interval_count ?? 1;
  if (n === 1) return plan.billing_interval === "week" ? "weekly" : plan.billing_interval === "year" ? "yearly" : "monthly";
  return `every ${billingPeriod(plan)}`;
}

/** A slot's focus, unless the class name already says it (e.g. "Saturday Conditioning"). */
export function focusLabel(focus: string | null | undefined, className: string | null | undefined) {
  if (!focus) return null;
  return className && className.toLowerCase().includes(focus.toLowerCase()) ? null : focus;
}
