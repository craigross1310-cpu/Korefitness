"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Clock, User } from "lucide-react";
import { classes, classBySlug } from "@/data/classes";
import { days, dayNames, partOfDay, sessions, timetableMeta, type Day, type Session } from "@/data/timetable";
import { booking } from "@/data/studio";
import { ArketaEmbed } from "./arketa-embed";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;
const filters = [{ slug: "all", name: "All classes" }, ...classes.map((c) => ({ slug: c.slug, name: c.name }))];
const jsDayToDay: Day[] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function levelTone(s: Session) {
  if (s.classSlug === "foundations") return "New to Lagree";
  if (!s.classSlug) return "Mixed ability";
  return "Some experience";
}

function SessionCard({ s, compact = false }: { s: Session; compact?: boolean }) {
  const cls = s.classSlug ? classBySlug(s.classSlug) : undefined;
  const beginner = s.classSlug === "foundations";
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.45, ease }}
      className={cn(
        "group relative flex flex-col border transition-colors duration-500",
        beginner ? "border-champagne/50 bg-champagne/[0.07]" : "border-ivory/10 bg-ivory/[0.025] hover:border-ivory/30",
        compact ? "p-4" : "p-5 md:p-6",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className={cn("font-light tabular-nums tracking-tight", compact ? "text-2xl" : "text-3xl")}>{s.time}</p>
        <p className="flex items-center gap-1 text-xs text-ivory/50">
          <Clock aria-hidden strokeWidth={1.25} className="size-3.5" /> {s.duration} min
        </p>
      </div>
      <p className={cn("mt-3 font-medium uppercase tracking-[0.12em]", compact ? "text-[13px] leading-snug" : "text-[15px]")}>
        {cls ? (
          <Link href={`/classes#${cls.slug}`} className="link-underline">{s.title}</Link>
        ) : (
          s.title
        )}
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-ivory/60">
        <User aria-hidden strokeWidth={1.25} className="size-3.5" /> {s.instructor}
      </p>
      <p className={cn("mt-3 eyebrow text-[10px]!", beginner ? "text-glow" : "text-ivory/40")}>{levelTone(s)}</p>
      <a
        href={booking.schedule}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Book ${s.title} at ${s.time} on ${dayNames[s.day]} with ${s.instructor} (opens the live schedule in a new tab)`}
        className={cn(
          "mt-5 inline-flex h-10 items-center justify-between gap-2 border-t border-ivory/10 pt-3 eyebrow text-ivory/80 transition-colors hover:text-glow",
        )}
      >
        Book <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
    </motion.li>
  );
}

export function TimetableView() {
  const params = useSearchParams();
  const initial = params.get("class");
  const [mode, setMode] = useState<"week" | "live">(params.get("view") === "live" ? "live" : "week");
  const [filter, setFilter] = useState<string>(filters.some((f) => f.slug === initial) ? initial! : "all");
  const [day, setDay] = useState<Day>("Mon");
  const [time, setTime] = useState<"all" | "Morning" | "Midday" | "Evening">("all");

  // Follow ?class= changes during client-side navigation within this page
  const [lastParam, setLastParam] = useState(initial);
  if (initial !== lastParam) {
    setLastParam(initial);
    if (filters.some((f) => f.slug === initial)) {
      setFilter(initial!);
      setMode("week");
    }
  }

  // Open the mobile day view on today (client-only to avoid a hydration mismatch).
  useEffect(() => {
    setDay(jsDayToDay[new Date().getDay()]);
  }, []);

  const visible = useMemo(
    () =>
      sessions.filter((s) => (filter === "all" || s.classSlug === filter) && (time === "all" || partOfDay(s.time) === time)),
    [filter, time],
  );
  const forDay = (d: Day) => visible.filter((s) => s.day === d).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div>
      {/* Mode switch */}
      <div className="flex flex-col gap-6 border-b border-ivory/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div role="tablist" aria-label="Timetable view" className="inline-flex w-full border border-ivory/15 p-1 md:w-auto">
          {[
            { id: "week", label: "Weekly timetable", short: "Timetable" },
            { id: "live", label: "Live availability", short: "Live spaces" },
          ].map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={mode === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => setMode(t.id as "week" | "live")}
              className={cn(
                "relative h-12 flex-1 px-6 eyebrow transition-colors md:flex-none",
                mode === t.id ? "text-ink" : "text-ivory/60 hover:text-ivory",
              )}
            >
              {mode === t.id && <motion.span layoutId="tt-mode" className="absolute inset-0 bg-ivory" transition={{ duration: 0.5, ease }} />}
              <span className="relative flex items-center justify-center gap-2">
                {t.id === "live" && <span className={cn("size-1.5 rounded-full", mode === "live" ? "bg-emerald-700" : "bg-emerald-400")} aria-hidden />}
                <span className="sm:hidden">{t.short}</span>
                <span className="hidden sm:inline">{t.label}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="max-w-md text-sm leading-relaxed text-ivory/50">
          {mode === "week"
            ? `Published timetable (${timetableMeta.weekLabel}). Spaces, waitlists and holiday changes are confirmed on the live schedule.`
            : `Live classes, spaces and waitlists straight from the studio's booking system, ${booking.provider}. Book and pay securely without leaving this page.`}
        </p>
      </div>

      {mode === "week" ? (
        <div id="panel-week" role="tabpanel">
          {/* Filters */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" role="group" aria-label="Filter by class">
              {filters.map((f) => (
                <button
                  key={f.slug}
                  type="button"
                  aria-pressed={filter === f.slug}
                  onClick={() => setFilter(f.slug)}
                  className={cn(
                    "h-10 shrink-0 rounded-full border px-4 text-sm transition-all duration-500",
                    filter === f.slug ? "border-ivory bg-ivory text-ink" : "border-ivory/15 text-ivory/70 hover:border-ivory/50",
                  )}
                >
                  {f.name}
                </button>
              ))}
            </div>
            <div className="flex gap-2" role="group" aria-label="Filter by time of day">
              {(["all", "Morning", "Midday", "Evening"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={time === t}
                  onClick={() => setTime(t)}
                  className={cn(
                    "h-10 flex-1 border-b px-2 text-sm transition-colors md:flex-none md:px-3",
                    time === t ? "border-champagne text-ivory" : "border-transparent text-ivory/50 hover:text-ivory",
                  )}
                >
                  {t === "all" ? "Any time" : t}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile / tablet: day strip */}
          <div className="mt-8 lg:hidden">
            <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5" role="tablist" aria-label="Choose a day">
              {days.map((d) => {
                const n = forDay(d).length;
                return (
                  <button
                    key={d}
                    role="tab"
                    aria-selected={day === d}
                    onClick={() => setDay(d)}
                    className={cn(
                      "flex h-20 w-[4.4rem] shrink-0 flex-col items-center justify-center gap-1 border transition-all duration-500",
                      day === d ? "border-ivory bg-ivory text-ink" : "border-ivory/12 text-ivory/70",
                    )}
                  >
                    <span className="eyebrow">{d}</span>
                    <span className={cn("text-xs", day === d ? "text-ink/60" : "text-ivory/40")}>{n} {n === 1 ? "class" : "classes"}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-8 display text-2xl">{dayNames[day]}</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {forDay(day).map((s) => (
                  <SessionCard key={`${s.day}-${s.time}`} s={s} />
                ))}
              </AnimatePresence>
            </ul>
            {forDay(day).length === 0 && (
              <p className="mt-5 border border-dashed border-ivory/15 p-8 text-center text-ivory/50">
                No matching classes on {dayNames[day]}. Try another day or filter.
              </p>
            )}
          </div>

          {/* Desktop: full week */}
          <div className="mt-10 hidden grid-cols-7 gap-3 lg:grid">
            {days.map((d) => (
              <section key={d} aria-label={dayNames[d]} className="min-w-0">
                <div className="mb-4 flex items-baseline justify-between border-b border-ivory/15 pb-3">
                  <h3 className="eyebrow">{dayNames[d]}</h3>
                  <span className="text-xs tabular-nums text-ivory/35">{forDay(d).length}</span>
                </div>
                <ul className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {forDay(d).map((s) => (
                      <SessionCard key={`${s.day}-${s.time}`} s={s} compact />
                    ))}
                  </AnimatePresence>
                  {forDay(d).length === 0 && <li className="border border-dashed border-ivory/10 py-10 text-center text-xs text-ivory/30">—</li>}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-ivory/45">
            <span className="flex items-center gap-2"><span className="size-3 border border-champagne/60 bg-champagne/10" aria-hidden /> Beginner-friendly (Foundations)</span>
            <span>All classes 45 minutes · max 12 people · UK time</span>
            <span>Source: {timetableMeta.source}, captured {timetableMeta.capturedOn}</span>
          </div>
        </div>
      ) : (
        <div id="panel-live" role="tabpanel" className="mt-8">
          <ArketaEmbed kind="schedule" title="Aura Lagree live class schedule (Arketa)" />
          <p className="mt-4 text-sm text-ivory/50">
            Prefer a full page?{" "}
            <a href={booking.schedule} target="_blank" rel="noopener noreferrer" className="link-underline text-ivory">
              Open the live schedule on {booking.provider}
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
}
