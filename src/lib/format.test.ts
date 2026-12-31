import { describe, expect, it } from "vitest";
import { addDaysKey, describeAccess, formatMoney, isoWeekdayOfKey, londonDateKey, londonIsoWeekday, londonToUtcIso } from "./format";
import { availabilityLabel } from "./availability";

describe("London time", () => {
  it("converts winter times (GMT) without an offset", () => {
    expect(londonToUtcIso("2026-12-14", "05:45")).toBe("2026-12-14T05:45:00.000Z");
  });
  it("converts summer times (BST) one hour back", () => {
    expect(londonToUtcIso("2026-07-13", "05:45")).toBe("2026-07-13T04:45:00.000Z");
  });
  it("handles the clock-change days", () => {
    // Clocks go forward 29 Mar 2026 01:00 GMT; back 25 Oct 2026 02:00 BST.
    expect(londonToUtcIso("2026-03-29", "08:30")).toBe("2026-03-29T07:30:00.000Z");
    expect(londonToUtcIso("2026-10-25", "08:30")).toBe("2026-10-25T08:30:00.000Z");
  });
  it("uses the London calendar day near midnight", () => {
    // 23:30 UTC on 30 Jun is 00:30 on 1 Jul in London.
    expect(londonDateKey("2026-06-30T23:30:00Z")).toBe("2026-07-01");
    expect(londonIsoWeekday("2026-06-30T23:30:00Z")).toBe(3);
  });
  it("adds days and finds ISO weekdays across month ends", () => {
    expect(addDaysKey("2026-12-30", 3)).toBe("2027-01-02");
    expect(isoWeekdayOfKey("2026-12-13")).toBe(7); // Sunday
    expect(isoWeekdayOfKey("2026-12-14")).toBe(1); // Monday
  });
});

describe("money and plans", () => {
  it("formats pence as pounds", () => {
    expect(formatMoney(12500)).toBe("£125.00");
    expect(formatMoney(12500, "gbp", { compact: true })).toBe("£125");
    expect(formatMoney(8050, "gbp", { compact: true })).toBe("£80.50");
  });
  it("describes plan access", () => {
    expect(describeAccess({ access_all_classes: true, allowed_weekdays: [] })).toBe("Every session in the timetable");
    expect(describeAccess({ access_all_classes: false, allowed_weekdays: [1, 3, 5, 6] })).toBe("Mon · Wed · Fri · Sat");
  });
});

describe("availability label", () => {
  it("shows remaining spaces", () => {
    expect(availabilityLabel({ capacity: 16, booked: 8, waitlist: 0 })).toBe("8 / 16 spaces remaining");
    expect(availabilityLabel({ capacity: 30, booked: 0, waitlist: 0 })).toBe("30 / 30 spaces remaining");
  });
  it("shows full and waiting list", () => {
    expect(availabilityLabel({ capacity: 16, booked: 16, waitlist: 0 })).toBe("Full");
    expect(availabilityLabel({ capacity: 16, booked: 16, waitlist: 3 })).toBe("Full · 3 waiting");
  });
  it("never shows negative spaces after a capacity reduction", () => {
    expect(availabilityLabel({ capacity: 10, booked: 12, waitlist: 0 })).toBe("Full");
  });
});

describe("membership wording", () => {
  it("describes billing periods", async () => {
    const { billingPeriod, billingAdverb } = await import("./format");
    expect(billingPeriod({ billing_interval: "week", billing_interval_count: 4 })).toBe("4 weeks");
    expect(billingPeriod({ billing_interval: "month", billing_interval_count: 1 })).toBe("month");
    expect(billingAdverb({ billing_interval: "week", billing_interval_count: 4 })).toBe("every 4 weeks");
    expect(billingAdverb({ billing_interval: "month" })).toBe("monthly");
  });
  it("describes class-type and weekly limits", async () => {
    const { describeAccess } = await import("./format");
    const names = new Map([["a", "Large Group"], ["b", "Saturday Conditioning"]]);
    const days = [1, 2, 3, 4, 5, 6, 7];
    expect(describeAccess({ access_all_classes: false, allowed_weekdays: days, allowed_class_ids: ["a", "b"] }, names))
      .toBe("Large Group & Saturday Conditioning");
    expect(describeAccess({ access_all_classes: false, allowed_weekdays: days, allowed_class_ids: ["a", "b"], sessions_per_week: 3 }, names))
      .toBe("Any 3 sessions a week · Large Group & Saturday Conditioning");
  });
});

describe("focusLabel", () => {
  it("hides a focus the class name already says", async () => {
    const { focusLabel } = await import("./format");
    expect(focusLabel("Conditioning", "Saturday Conditioning")).toBeNull();
    expect(focusLabel("Upper body one", "Large Group")).toBe("Upper body one");
    expect(focusLabel(null, "Large Group")).toBeNull();
  });
});
