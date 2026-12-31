"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { CheckCircle2, Pause, Play, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";
import { Button, SubmitButton } from "@/components/ui/button";
import { FormMessage, Notice } from "@/components/ui/notice";
import { WEEKDAYS, weekdayName } from "@/lib/format";
import type { ActionState } from "@/lib/action-state";
import { createSchedule, deleteSchedule, previewScheduleImpact, setScheduleActive, updateSchedule, type AffectedSession } from "../actions";
import type { ClassType, SlotRow } from "./schedule-manager";
import { ImpactList } from "./impact-list";
import { ActionForm } from "@/components/ui/action-form";

export function SlotEditor({ slot, defaultWeekday, classes, todayKey, onClose }: {
  slot: SlotRow | null; defaultWeekday: number; classes: ClassType[]; todayKey: string; onClose: () => void;
}) {
  const editing = Boolean(slot);
  const [state, action, saving] = useActionState(editing ? updateSchedule : createSchedule, null);
  const [weekday, setWeekday] = useState(slot?.weekday ?? defaultWeekday);
  const [time, setTime] = useState(slot?.startTime ?? "18:00");
  const [capacity, setCapacity] = useState(slot?.capacity ?? (defaultWeekday === 6 ? 30 : 16));
  const [from, setFrom] = useState(todayKey);
  const [impact, setImpact] = useState<AffectedSession[] | null>(editing ? null : []);
  const [mode, setMode] = useState<"edit" | "delete" | "pause">("edit");
  const [notify, setNotify] = useState(true);
  const [pending, start] = useTransition();
  const [secondary, setSecondary] = useState<ActionState>(null);

  useEffect(() => {
    if (!slot) return;
    let live = true;
    setImpact(null);
    previewScheduleImpact(slot.id, from).then((r) => live && setImpact(r));
    return () => { live = false; };
  }, [slot, from]);

  const done = state?.ok ? state : secondary?.ok ? secondary : null;
  if (done) {
    return (
      <Modal open onClose={onClose} title="Timetable updated">
        <div className="flex gap-3"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-ok" /><p className="text-[15px] text-graphite">{done.message}</p></div>
        <Button className="mt-6 w-full" onClick={onClose}>Done</Button>
      </Modal>
    );
  }

  const dayChanged = slot && weekday !== slot.weekday;
  const timeChanged = slot && time !== slot.startTime;
  const maxBooked = Math.max(0, ...(impact ?? []).map((s) => s.members.filter((m) => !m.waiting).length));

  if (slot && mode !== "edit") {
    const del = mode === "delete";
    return (
      <Modal open onClose={onClose} title={del ? "Remove this class?" : slot.isActive ? "Pause this class?" : "Resume this class?"}
        description={`${weekdayName(slot.weekday)} ${slot.startTime} · ${slot.className}`}>
        <div className="space-y-4">
          <p className="text-[14px] text-graphite">
            {del
              ? "It will be taken off the weekly timetable. Upcoming classes with bookings are cancelled; empty ones are removed. Past attendance is kept."
              : slot.isActive
                ? "Upcoming classes are taken off the timetable until you resume. Booked classes are cancelled."
                : "Upcoming classes will be put back on the timetable and opened for booking."}
          </p>
          {(del || slot.isActive) && <ImpactList sessions={impact} intro="Their bookings will be cancelled." />}
          {(del || slot.isActive) && <Checkbox checked={notify} onChange={(e) => setNotify(e.target.checked)} label="Email affected members" />}
          <FormMessage state={secondary} />
          <div className="flex gap-2 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setMode("edit")}>Back</Button>
            <Button
              variant={del ? "danger" : "primary"} className="flex-1" loading={pending}
              onClick={() => start(async () => setSecondary(del ? await deleteSchedule(slot.id, notify) : await setScheduleActive(slot.id, !slot.isActive, notify)))}
            >
              {del ? "Remove class" : slot.isActive ? "Pause class" : "Resume class"}
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  const fe = state?.fieldErrors ?? {};
  return (
    <Modal open onClose={onClose} wide title={editing ? "Edit class" : "Add weekly class"} description={editing ? `${weekdayName(slot!.weekday)} ${slot!.startTime} · ${slot!.className}` : "Repeats every week until you change it."}>
      <ActionForm action={action} pending={saving} className="space-y-5">
        {slot && <input type="hidden" name="schedule_id" value={slot.id} />}
        <FormMessage state={state} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Class" htmlFor="class_id">
            <Select id="class_id" name="class_id" defaultValue={slot?.classId ?? classes[0]?.id}>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Session focus (optional)" htmlFor="focus" error={fe.focus} hint="Shown on the timetable, e.g. Upper body one">
            <Input id="focus" name="focus" maxLength={60} defaultValue={slot?.focus ?? ""} placeholder="e.g. Upper body one" />
          </Field>
          <Field label="Day" htmlFor="weekday">
            <Select id="weekday" name="weekday" value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>
              {WEEKDAYS.map((d) => <option key={d.iso} value={d.iso}>{d.long}</option>)}
            </Select>
          </Field>
          <Field label="Start time" htmlFor="start_time" error={fe.start_time}>
            <Input id="start_time" name="start_time" type="time" step={300} value={time} onChange={(e) => setTime(e.target.value)} required />
          </Field>
          <Field label="Length (minutes)" htmlFor="duration" error={fe.duration}>
            <Input id="duration" name="duration" type="number" min={5} max={600} step={5} defaultValue={slot?.duration ?? 45} required />
          </Field>
          <Field label="Capacity (members)" htmlFor="capacity" error={fe.capacity} hint={slot && capacity < maxBooked ? `Some classes already have ${maxBooked} booked — they'll keep their places.` : undefined}>
            <Input id="capacity" name="capacity" type="number" min={1} max={500} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} required />
          </Field>
          <Field label={editing ? "Change takes effect from" : "First class on or after"} htmlFor="effective_from" hint={editing ? "Pick a future date to schedule the change in advance." : undefined}>
            <Input id="effective_from" name="effective_from" type="date" min={todayKey} value={from} onChange={(e) => setFrom(e.target.value || todayKey)} />
          </Field>
          <Field label="Last class (optional)" htmlFor="effective_until" hint="Leave empty to run indefinitely." className="sm:col-span-2">
            <Input id="effective_until" name="effective_until" type="date" min={from} defaultValue={slot?.effectiveUntil ?? ""} />
          </Field>
        </div>

        {editing && (
          <div className="space-y-3">
            {dayChanged ? (
              <Notice tone="warn">Moving to {weekdayName(weekday)} cancels upcoming {weekdayName(slot!.weekday)} classes that have bookings. Members are told and can rebook on the new day.</Notice>
            ) : timeChanged ? (
              <Notice tone="info">Booked members keep their places and are told the new time ({time}).</Notice>
            ) : null}
            <ImpactList sessions={impact} intro={dayChanged ? "Their bookings will be cancelled." : timeChanged ? "They'll be told about the change." : "They keep their bookings."} />
            <Checkbox name="notify" checked={notify} onChange={(e) => setNotify(e.target.checked)} label="Email affected members about this change" />
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          {slot ? (
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="sm" onClick={() => setMode("pause")}>
                {slot.isActive ? <><Pause className="size-3.5" /> Pause</> : <><Play className="size-3.5" /> Resume</>}
              </Button>
              <Button type="button" variant="ghost" size="sm" className="text-bad hover:bg-bad-soft" onClick={() => setMode("delete")}><Trash2 className="size-3.5" /> Remove</Button>
            </div>
          ) : <span />}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <SubmitButton pendingLabel="Saving…" className="flex-1 sm:flex-none">{editing ? "Save changes" : "Add to timetable"}</SubmitButton>
          </div>
        </div>
      </ActionForm>
    </Modal>
  );
}
