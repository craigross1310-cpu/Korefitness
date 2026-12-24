/**
 * Cancellation notice periods. With a notice period, a cancelled membership
 * keeps running (and billing) until the first billing date that is at least
 * `noticeDays` away, so it always ends on a period boundary — no part-periods.
 */
export type Interval = { unit: "week" | "month" | "year" | string; count: number };

export function addInterval(d: Date, i: Interval): Date {
  const out = new Date(d);
  const n = Math.max(1, i.count || 1);
  if (i.unit === "week") out.setUTCDate(out.getUTCDate() + 7 * n);
  else if (i.unit === "year") out.setUTCFullYear(out.getUTCFullYear() + n);
  else out.setUTCMonth(out.getUTCMonth() + n);
  return out;
}

export function noticeEndDate(periodEnd: Date | string | null, noticeDays: number, interval: Interval, now = new Date()): Date | null {
  if (!periodEnd) return null;
  let end = new Date(periodEnd);
  if (!(noticeDays > 0)) return end;
  const earliest = new Date(now.getTime() + noticeDays * 86_400_000);
  for (let i = 0; end < earliest && i < 60; i++) end = addInterval(end, interval);
  return end;
}

/** "one month's notice", "4 weeks' notice", "14 days' notice". */
export function noticeLabel(days: number) {
  if (!(days > 0)) return null;
  if (days >= 28 && days <= 31) return "one month's notice";
  if (days % 7 === 0) return `${days / 7} week${days === 7 ? "" : "s"}' notice`;
  return `${days} days' notice`;
}
