/**
 * Published timetable snapshot, taken from the studio's live Arketa schedule
 * for the week commencing Monday 14 December 2026 (the most recent complete
 * week when this demo was built). All times are UK time, every class is
 * 45 minutes and capped at 12 people.
 *
 * Live spaces, waitlists and seasonal changes are only shown in the official
 * Arketa schedule, which the timetable page embeds and links to.
 * To update: replace the entries below with the latest week.
 */

export const timetableMeta = {
  weekCommencing: "2026-12-14",
  weekLabel: "Week of 14 December 2026",
  source: "Aura Lagree's live Arketa schedule",
  capturedOn: "17 December 2026",
} as const;

export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = (typeof days)[number];

export const dayNames: Record<Day, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

export type Session = {
  day: Day;
  time: string; // 24h, UK time
  duration: number;
  /** Name exactly as published on the booking schedule. */
  name: string;
  /** Short display title. */
  title: string;
  /** Matching class type on the Classes page, where one exists. */
  classSlug?: string;
  instructor: string;
};

const s = (day: Day, time: string, name: string, title: string, instructor: string, classSlug?: string): Session => ({
  day,
  time,
  duration: 45,
  name,
  title,
  instructor,
  classSlug,
});

export const sessions: Session[] = [
  s("Mon", "07:30", "Lagree Fitness: Full Body AM", "Full Body AM", "Lauren", "full-body"),
  s("Mon", "10:30", "Lagree Fitness: Full Body", "Full Body", "Lauren", "full-body"),
  s("Mon", "18:30", "Lagree Fitness: Full Body", "Full Body", "Remy", "full-body"),

  s("Tue", "10:30", "Lagree Fitness: Full Body", "Full Body", "Nikki", "full-body"),
  s("Tue", "18:30", "Lagree Fitness: Full Body", "Full Body", "Jenna", "full-body"),
  s("Tue", "19:30", "Lagree Fitness: Arms & Abs", "Arms & Abs", "Jenna", "arms-and-abs"),

  s("Wed", "07:00", "Lagree Fitness: Full Body AM", "Full Body AM", "Remy", "full-body"),
  s("Wed", "09:30", "Lagree Fitness: Full Body", "Full Body", "Remy", "full-body"),
  s("Wed", "17:30", "Lagree Fitness: Mixed Ability", "Mixed Ability", "Jay Reilly"),
  s("Wed", "18:30", "Lagree Fitness: Full Body", "Full Body", "Jay Reilly", "full-body"),

  s("Thu", "07:00", "Lagree Fitness: Full Body AM", "Full Body AM", "Laura", "full-body"),
  s("Thu", "18:30", "Lagree Fitness: Abs & Glutes", "Abs & Glutes", "Nikki", "abs-and-glutes"),

  s("Fri", "06:30", "Lagree Fitness: Foundations AM", "Foundations AM", "Caitlyn", "foundations"),
  s("Fri", "07:30", "Lagree Fitness: Full Body AM", "Full Body AM", "Caitlyn", "full-body"),
  s("Fri", "10:30", "Lagree Fitness: Foundations", "Foundations", "Caitlyn", "foundations"),

  s("Sat", "08:30", "Lagree Fitness - Full Body", "Full Body", "Laura", "full-body"),
  s("Sat", "09:30", "Lagree Fitness: Full Body", "Full Body", "Laura", "full-body"),
  s("Sat", "10:30", "Lagree Fitness: Foundations", "Foundations", "Laura", "foundations"),

  s("Sun", "09:00", "Lagree Fitness - Full Body", "Full Body", "Cara", "full-body"),
  s("Sun", "10:00", "Lagree Fitness - Full Body", "Full Body", "Cara", "full-body"),
];

export const sessionsByDay = (day: Day) =>
  sessions.filter((x) => x.day === day).sort((a, b) => a.time.localeCompare(b.time));

export const instructors = Array.from(new Set(sessions.map((x) => x.instructor))).sort();

export function partOfDay(time: string): "Morning" | "Midday" | "Evening" {
  const h = Number(time.slice(0, 2));
  if (h < 10) return "Morning";
  if (h < 17) return "Midday";
  return "Evening";
}
