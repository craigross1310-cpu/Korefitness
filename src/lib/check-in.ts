/**
 * Weekly check-in metrics and goal categories, as the gym set them. Shared by
 * the member form, the member history and the coach's inbox.
 */
export const GOAL_CATEGORIES = [
  { value: "strength", label: "Muscle & strength", short: "Strength" },
  { value: "fitness", label: "Fitness & events", short: "Fitness" },
  { value: "habit", label: "Consistency & habits", short: "Habits" },
  { value: "mobility", label: "Mobility & wellbeing", short: "Mobility" },
] as const;

const LEGACY: Record<string, string> = { body: "Body", other: "Goal" };

export function goalCategoryLabel(value: string, short = true) {
  const c = GOAL_CATEGORIES.find((g) => g.value === value);
  return c ? (short ? c.short : c.label) : LEGACY[value] ?? "Goal";
}

/** When members are asked to check in (shown in the app and reminder email). */
export const CHECK_IN_WINDOW = "Sunday, 4pm – 8pm";

type Metrics = {
  avg_daily_steps: number | null;
  protein_days: number | null;
  water_litres: number | null;
  sessions_completed: number | null;
  body_weight_kg: number | null;
  energy?: number | null;
  sleep?: number | null;
  mood?: number | null;
};

export const formatSteps = (n: number) => new Intl.NumberFormat("en-GB").format(n);

/** One-line summary: "8,200 steps/day · protein 5/7 days · 2.5 L water · 3 sessions · 78.4 kg". */
export function checkInSummary(c: Metrics) {
  const parts: string[] = [];
  if (c.avg_daily_steps !== null) parts.push(`${formatSteps(c.avg_daily_steps)} steps/day`);
  if (c.protein_days !== null) parts.push(`protein ${c.protein_days}/7 days`);
  if (c.water_litres !== null) parts.push(`${c.water_litres} L water/day`);
  if (c.sessions_completed !== null) parts.push(`${c.sessions_completed} session${c.sessions_completed === 1 ? "" : "s"}`);
  // Older check-ins used 1–5 scores instead.
  if (!parts.length && c.energy) parts.push(`Energy ${c.energy}/5`, `Sleep ${c.sleep}/5`, `Mood ${c.mood}/5`);
  if (c.body_weight_kg) parts.push(`${c.body_weight_kg} kg`);
  return parts.join(" · ");
}

/** Flags for the coach: things worth a closer look in a reply. */
export function checkInFlags(c: Metrics) {
  const flags: string[] = [];
  if (c.protein_days !== null && c.protein_days <= 2) flags.push("Low protein");
  if (c.avg_daily_steps !== null && c.avg_daily_steps < 5000) flags.push("Low steps");
  if (c.sessions_completed === 0) flags.push("No sessions");
  if (c.water_litres !== null && c.water_litres < 1.5) flags.push("Low water");
  if ([c.energy, c.sleep, c.mood].some((v) => v != null && v <= 2)) flags.push("Low scores");
  return flags;
}
