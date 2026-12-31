"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, CalendarPlus, List, Pause, Pencil, Plus, Users } from "lucide-react";
import { WEEKDAYS, formatTime, isoWeekdayOfKey, weekdayName, formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { CapacityBar } from "@/components/ui/progress";
import { SlotEditor } from "./slot-editor";
import { CancelSessionDialog, ClassTypeDialog, OneOffDialog, SessionEditDialog, ReinstateButton } from "./session-dialogs";

export type ClassType = { id: string; name: string; description: string | null; duration: number; dropInPence: number | null };
export type SlotRow = {
  id: string; classId: string; className: string; weekday: number; startTime: string; duration: number; capacity: number;
  effectiveFrom: string; effectiveUntil: string | null; isActive: boolean; focus: string | null;
};
export type SessionRow = {
  id: string; classId: string; name: string; title: string | null; startsAt: string; endsAt: string; dateKey: string;
  capacity: number; booked: number; waitlist: number; status: "scheduled" | "cancelled"; isOneOff: boolean;
  notes: string | null; scheduleId: string | null; cancellationReason: string | null;
};

const endTime = (start: string, mins: number) => {
  const [h, m] = start.split(":").map(Number);
  const t = h * 60 + m + mins;
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export function ScheduleManager({ classes, slots, sessions, todayKey, initialView }: {
  classes: ClassType[]; slots: SlotRow[]; sessions: SessionRow[]; todayKey: string; initialView: "week" | "list";
}) {
  const [view, setView] = useState<"week" | "list">(initialView);
  const [editing, setEditing] = useState<SlotRow | null>(null);
  const [creating, setCreating] = useState<number | null>(null);
  const [oneOff, setOneOff] = useState(false);
  const [editSession, setEditSession] = useState<SessionRow | null>(null);
  const [cancelling, setCancelling] = useState<SessionRow | null>(null);
  const [classDialog, setClassDialog] = useState<ClassType | "new" | null>(null);

  const byDay = new Map<number, SlotRow[]>();
  for (const s of slots) byDay.set(s.weekday, [...(byDay.get(s.weekday) ?? []), s]);
  const sessionsByDay = new Map<string, SessionRow[]>();
  for (const s of sessions) sessionsByDay.set(s.dateKey, [...(sessionsByDay.get(s.dateKey) ?? []), s]);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="inline-flex w-fit rounded-full bg-white p-1 ring-1 ring-line">
          {([["week", "Weekly calendar", CalendarDays], ["list", "Upcoming sessions", List]] as const).map(([v, label, Icon]) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
              className={cn("flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition", view === v ? "bg-ink text-white" : "text-mute hover:text-ink")}>
              <Icon className="size-4" /> {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setOneOff(true)}><CalendarPlus className="size-4" /> One-off class</Button>
          <Button size="sm" onClick={() => setCreating(1)}><Plus className="size-4" /> Add weekly class</Button>
        </div>
      </div>

      {view === "week" ? (
        <>
          <p className="text-[13px] text-mute">Your repeating weekly timetable. Tap a class to change its time, day or capacity, pause it, or remove it.</p>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
            {WEEKDAYS.map((d) => {
              const list = byDay.get(d.iso) ?? [];
              return (
                <section key={d.iso} className="flex flex-col rounded-2xl bg-white/60 p-2 ring-1 ring-line xl:min-h-72">
                  <header className="flex items-center justify-between px-2 pb-2 pt-1.5">
                    <h2 className="text-[13px] font-semibold"><span className="xl:hidden">{d.long}</span><span className="hidden xl:inline">{d.short}</span></h2>
                    <span className="text-[11px] text-ash">{list.length || ""}</span>
                  </header>
                  <div className="flex-1 space-y-2">
                    {list.map((s) => {
                      const future = s.effectiveFrom > todayKey;
                      return (
                        <button key={s.id} onClick={() => setEditing(s)}
                          className={cn("group w-full rounded-xl p-3 text-left ring-1 transition-all hover:-translate-y-0.5 hover:shadow-lift",
                            s.isActive ? "bg-white ring-line hover:ring-ink" : "bg-bone/60 ring-transparent")}>
                          <div className="flex items-start justify-between gap-2">
                            <p className={cn("tabular font-display text-[17px] font-semibold leading-none", !s.isActive && "text-mute")}>{s.startTime}</p>
                            <Pencil className="size-3.5 text-ash opacity-0 transition group-hover:opacity-100" />
                          </div>
                          <p className="tabular mt-1 text-[11px] text-mute">until {endTime(s.startTime, s.duration)}</p>
                          <p className="mt-2 truncate text-[12px] font-medium">{s.className}</p>
                          {s.focus && <p className="truncate text-[11px] text-mute">{s.focus}</p>}
                          <p className="mt-0.5 flex items-center gap-1 text-[12px] text-mute"><Users className="size-3" /> {s.capacity} max</p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {!s.isActive && <Badge tone="warn"><Pause className="size-2.5" /> Paused</Badge>}
                            {future && <Badge tone="outline">From {formatDate(s.effectiveFrom)}</Badge>}
                            {s.effectiveUntil && <Badge tone="outline">Until {formatDate(s.effectiveUntil)}</Badge>}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <button onClick={() => setCreating(d.iso)} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-sand py-2.5 text-[12px] font-medium text-mute transition hover:border-ink hover:text-ink">
                    <Plus className="size-3.5" /> Add
                  </button>
                </section>
              );
            })}
          </div>

          <Card>
            <CardHeader title="Class types" description="The names members see on the timetable." action={<Button size="sm" variant="secondary" onClick={() => setClassDialog("new")}><Plus className="size-4" /> New type</Button>} />
            <CardBody className="pt-3">
              <ul className="divide-y divide-line">
                {classes.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-medium">{c.name}</p>
                      <p className="truncate text-[13px] text-mute">{c.description ?? "No description"} · {c.duration} min</p>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => setClassDialog(c)}><Pencil className="size-3.5" /> Edit</Button>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </>
      ) : (
        <div className="space-y-6">
          <p className="text-[13px] text-mute">Every individual class over the next five weeks. Change or cancel a single date without touching the weekly timetable.</p>
          {[...sessionsByDay.entries()].map(([key, list]) => (
            <section key={key}>
              <h2 className="eyebrow mb-2">{weekdayName(isoWeekdayOfKey(key))} · {formatDate(`${key}T12:00:00Z`)}{key === todayKey && " · Today"}</h2>
              <ul className="overflow-hidden rounded-2xl bg-white ring-1 ring-line divide-y divide-line">
                {list.map((s) => {
                  const cancelled = s.status === "cancelled";
                  return (
                    <li key={s.id} className={cn("flex flex-col gap-3 p-4 sm:flex-row sm:items-center", cancelled && "bg-paper/60")}>
                      <div className="flex flex-1 items-center gap-4">
                        <div className="w-16 shrink-0">
                          <p className={cn("tabular font-display text-[17px] font-semibold", cancelled && "text-mute line-through")}>{formatTime(s.startsAt)}</p>
                          <p className="tabular text-[11px] text-mute">{formatTime(s.endsAt)}</p>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-[14px] font-medium">{s.name}</p>
                            {s.isOneOff && <Badge tone="outline">One-off</Badge>}
                            {cancelled && <Badge tone="bad">Cancelled</Badge>}
                          </div>
                          {cancelled ? (
                            <p className="text-[12px] text-mute">{s.cancellationReason ?? "Cancelled"}</p>
                          ) : (
                            <div className="mt-1.5 flex items-center gap-3">
                              <CapacityBar booked={s.booked} capacity={s.capacity} className="max-w-40" />
                              <span className="tabular shrink-0 text-[12px] text-mute">{s.booked}/{s.capacity}{s.waitlist > 0 && ` · ${s.waitlist} waiting`}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1.5 sm:shrink-0">
                        <Link href={`/admin/bookings/${s.id}`} className="inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium ring-1 ring-line transition hover:bg-paper">Bookings</Link>
                        {cancelled ? (
                          new Date(s.startsAt) > new Date() && <ReinstateButton sessionId={s.id} />
                        ) : (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => setEditSession(s)}>Edit</Button>
                            <Button size="sm" variant="ghost" className="text-bad hover:bg-bad-soft" onClick={() => setCancelling(s)}>Cancel</Button>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      {(editing || creating) && (
        <SlotEditor
          key={editing?.id ?? `new-${creating}`}
          slot={editing}
          defaultWeekday={creating ?? 1}
          classes={classes}
          todayKey={todayKey}
          onClose={() => { setEditing(null); setCreating(null); }}
        />
      )}
      {oneOff && <OneOffDialog classes={classes} todayKey={todayKey} onClose={() => setOneOff(false)} />}
      {editSession && <SessionEditDialog session={editSession} onClose={() => setEditSession(null)} />}
      {cancelling && <CancelSessionDialog session={cancelling} onClose={() => setCancelling(null)} />}
      {classDialog && <ClassTypeDialog value={classDialog === "new" ? null : classDialog} onClose={() => setClassDialog(null)} />}
    </div>
  );
}
