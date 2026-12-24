import { describe, expect, it } from "vitest";
import { checkInFlags, checkInSummary, goalCategoryLabel } from "./check-in";

const base = { avg_daily_steps: 8200, protein_days: 5, water_litres: 2.5, sessions_completed: 3, body_weight_kg: 78.4 };

describe("check-ins", () => {
  it("summarises the gym's metrics", () => {
    expect(checkInSummary(base)).toBe("8,200 steps/day · protein 5/7 days · 2.5 L water/day · 3 sessions · 78.4 kg");
  });
  it("still reads older 1–5 check-ins", () => {
    expect(checkInSummary({ avg_daily_steps: null, protein_days: null, water_litres: null, sessions_completed: null, body_weight_kg: null, energy: 4, sleep: 3, mood: 5 }))
      .toBe("Energy 4/5 · Sleep 3/5 · Mood 5/5");
  });
  it("flags weeks worth a closer look", () => {
    expect(checkInFlags(base)).toEqual([]);
    expect(checkInFlags({ ...base, protein_days: 1, sessions_completed: 0 })).toEqual(["Low protein", "No sessions"]);
  });
  it("labels goal categories", () => {
    expect(goalCategoryLabel("mobility", false)).toBe("Mobility & wellbeing");
    expect(goalCategoryLabel("body")).toBe("Body");
  });
});
