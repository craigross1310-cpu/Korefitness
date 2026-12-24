import { describe, expect, it } from "vitest";
import { noticeEndDate, noticeLabel } from "./notice";

const fourWeeks = { unit: "week", count: 4 } as const;

describe("cancellation notice", () => {
  const now = new Date("2026-12-24T12:00:00Z");

  it("ends at the current period end when there's no notice period", () => {
    expect(noticeEndDate("2027-01-03T09:00:00Z", 0, fourWeeks, now)?.toISOString()).toBe("2027-01-03T09:00:00.000Z");
  });

  it("runs on to the first billing date at least a month away", () => {
    // Period ends in 10 days → one more 4-week block (38 days ≥ 30).
    expect(noticeEndDate("2027-01-03T09:00:00Z", 30, fourWeeks, now)?.toISOString()).toBe("2027-01-31T09:00:00.000Z");
    // Period ends in 31 days → that's already enough notice.
    expect(noticeEndDate("2027-01-24T09:00:00Z", 30, fourWeeks, now)?.toISOString()).toBe("2027-01-24T09:00:00.000Z");
  });

  it("works for monthly plans too", () => {
    expect(noticeEndDate("2027-01-05T00:00:00Z", 30, { unit: "month", count: 1 }, now)?.toISOString()).toBe("2027-02-05T00:00:00.000Z");
  });

  it("labels the notice period", () => {
    expect(noticeLabel(30)).toBe("one month's notice");
    expect(noticeLabel(28)).toBe("one month's notice");
    expect(noticeLabel(14)).toBe("2 weeks' notice");
    expect(noticeLabel(0)).toBeNull();
  });
});
