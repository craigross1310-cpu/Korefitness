import { WEEKDAYS } from "@/lib/format";
import type { WeeklySlot } from "@/lib/data/public";
import { cn } from "@/lib/cn";

/** Tonal styles per class type, in order: the brand is monochrome, so types differ by weight, not hue. */
const TONES = [
  { card: "bg-ink text-white ring-ink", sub: "text-white/55", dot: "bg-ink" },
  { card: "bg-white text-ink ring-ink/70", sub: "text-mute", dot: "bg-white ring-2 ring-ink" },
  { card: "bg-sand/60 text-ink ring-sand", sub: "text-graphite/70", dot: "bg-sand" },
  { card: "bg-bone text-ink ring-line", sub: "text-mute", dot: "bg-bone ring-1 ring-line" },
];

export function classTones(slots: WeeklySlot[]) {
  const order = [...new Map(slots.map((s) => [s.classId, s.className])).entries()];
  return new Map(order.map(([id, name], i) => [id, { name, ...TONES[i % TONES.length] }]));
}

/** The weekly timetable, one column per day, each session labelled with its class type. */
export function WeekGrid({ slots, showCapacity = true }: { slots: WeeklySlot[]; showCapacity?: boolean }) {
  const tones = classTones(slots);
  return (
    <div className="space-y-6">
      <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Class types">
        {[...tones.entries()].map(([id, t]) => (
          <li key={id} className="flex items-center gap-2 text-[13px] font-medium text-graphite">
            <span className={cn("size-3 rounded-full", t.dot)} aria-hidden /> {t.name}
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {WEEKDAYS.map((d) => {
          const list = slots.filter((s) => s.weekday === d.iso);
          return (
            <div key={d.iso} className={list.length ? "rounded-2xl bg-white p-3 ring-1 ring-line shadow-soft" : "rounded-2xl border border-dashed border-sand p-3"}>
              <p className="eyebrow px-1 pt-1">{d.long}</p>
              <ul className="mt-3 space-y-2">
                {list.length ? (
                  list.map((s) => {
                    const t = tones.get(s.classId)!;
                    return (
                      <li key={s.time} className={cn("rounded-xl px-3 py-2.5 ring-1", t.card)}>
                        <p className="tabular font-display text-lg font-semibold leading-none">{s.time}</p>
                        <p className="mt-1.5 text-[12px] font-medium leading-tight">{s.className}</p>
                        {s.focus && <p className={cn("text-[11px] leading-tight", t.sub)}>{s.focus}</p>}
                        {showCapacity && <p className={cn("mt-0.5 text-[11px]", t.sub)}>Up to {s.capacity}</p>}
                      </li>
                    );
                  })
                ) : (
                  <li className="px-1 text-sm text-ash">No sessions</li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
