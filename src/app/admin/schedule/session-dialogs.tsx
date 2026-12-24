"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Button, SubmitButton } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/notice";
import { formatDayLong, formatTime, londonDateKey } from "@/lib/format";
import type { ActionState } from "@/lib/action-state";
import { cancelSession, createOneOffSession, previewSessionImpact, reinstateSession, saveClassType, updateSession, type AffectedSession } from "../actions";
import type { ClassType, SessionRow } from "./schedule-manager";
import { ImpactList } from "./impact-list";
import { ActionForm } from "@/components/ui/action-form";

function Success({ message, onClose, title = "Done" }: { message?: string; onClose: () => void; title?: string }) {
  return (
    <Modal open onClose={onClose} title={title}>
      <div className="flex gap-3"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-ok" /><p className="text-[15px] text-graphite">{message}</p></div>
      <Button className="mt-6 w-full" onClick={onClose}>Done</Button>
    </Modal>
  );
}

function useImpact(sessionId: string) {
  const [impact, setImpact] = useState<AffectedSession[] | null>(null);
  useEffect(() => { previewSessionImpact(sessionId).then(setImpact); }, [sessionId]);
  return impact;
}

export function OneOffDialog({ classes, todayKey, onClose }: { classes: ClassType[]; todayKey: string; onClose: () => void }) {
  const [state, action, pending] = useActionState(createOneOffSession, null);
  if (state?.ok) return <Success message={state.message} onClose={onClose} />;
  return (
    <Modal open onClose={onClose} title="One-off class" description="A single extra session — a special, a holiday class or an extra slot.">
      <ActionForm action={action} pending={pending} className="space-y-4">
        <FormMessage state={state} />
        <Field label="Class" htmlFor="oo_class">
          <Select id="oo_class" name="class_id">{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        </Field>
        <Field label="Title (optional)" htmlFor="oo_title" hint="Shown instead of the class name, e.g. “Christmas Eve Special”.">
          <Input id="oo_title" name="title" maxLength={80} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Date" htmlFor="oo_date"><Input id="oo_date" name="date" type="date" min={todayKey} required /></Field>
          <Field label="Start time" htmlFor="oo_time"><Input id="oo_time" name="start_time" type="time" step={300} required /></Field>
          <Field label="Length (min)" htmlFor="oo_dur"><Input id="oo_dur" name="duration" type="number" min={5} step={5} defaultValue={45} /></Field>
          <Field label="Capacity" htmlFor="oo_cap"><Input id="oo_cap" name="capacity" type="number" min={1} defaultValue={16} /></Field>
        </div>
        <Field label="Note for members (optional)" htmlFor="oo_notes"><Textarea id="oo_notes" name="notes" rows={2} maxLength={300} /></Field>
        <div className="flex gap-2 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <SubmitButton className="flex-1" pendingLabel="Creating…">Create class</SubmitButton>
        </div>
      </ActionForm>
    </Modal>
  );
}

export function SessionEditDialog({ session, onClose }: { session: SessionRow; onClose: () => void }) {
  const [state, action, pending] = useActionState(updateSession, null);
  const impact = useImpact(session.id);
  const [notify, setNotify] = useState(true);
  if (state?.ok) return <Success message={state.message} onClose={onClose} />;
  const duration = Math.round((new Date(session.endsAt).getTime() - new Date(session.startsAt).getTime()) / 60000);
  return (
    <Modal open onClose={onClose} title="Edit this class" description={`${formatDayLong(session.startsAt)} · ${formatTime(session.startsAt)} — changes this date only.`}>
      <ActionForm action={action} pending={pending} className="space-y-4">
        <input type="hidden" name="session_id" value={session.id} />
        <FormMessage state={state} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Date" htmlFor="se_date"><Input id="se_date" name="date" type="date" min={londonDateKey()} defaultValue={session.dateKey} required /></Field>
          <Field label="Start time" htmlFor="se_time"><Input id="se_time" name="start_time" type="time" step={300} defaultValue={formatTime(session.startsAt)} required /></Field>
          <Field label="Length (min)" htmlFor="se_dur"><Input id="se_dur" name="duration" type="number" min={5} step={5} defaultValue={duration} /></Field>
          <Field label="Capacity" htmlFor="se_cap" error={state?.fieldErrors?.capacity} hint={`${session.booked} booked`}><Input id="se_cap" name="capacity" type="number" min={1} defaultValue={session.capacity} /></Field>
        </div>
        <Field label="Title (optional)" htmlFor="se_title"><Input id="se_title" name="title" defaultValue={session.title ?? ""} /></Field>
        <Field label="Note for members (optional)" htmlFor="se_notes"><Textarea id="se_notes" name="notes" rows={2} defaultValue={session.notes ?? ""} /></Field>
        <ImpactList sessions={impact} intro="If you change the time they stay booked and are told." />
        <Checkbox name="notify" checked={notify} onChange={(e) => setNotify(e.target.checked)} label="Email booked members if the time changes" />
        <div className="flex gap-2 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <SubmitButton className="flex-1" pendingLabel="Saving…">Save</SubmitButton>
        </div>
      </ActionForm>
    </Modal>
  );
}

export function CancelSessionDialog({ session, onClose }: { session: SessionRow; onClose: () => void }) {
  const impact = useImpact(session.id);
  const [reason, setReason] = useState("");
  const [notify, setNotify] = useState(true);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>(null);
  if (result?.ok) return <Success title="Class cancelled" message={result.message} onClose={onClose} />;
  return (
    <Modal open onClose={onClose} title="Cancel this class?" description={`${formatDayLong(session.startsAt)} · ${formatTime(session.startsAt)} · ${session.name}`}>
      <div className="space-y-4">
        <p className="text-[14px] text-graphite">Only this date is cancelled — the weekly timetable stays the same. Bookings are released.</p>
        <ImpactList sessions={impact} intro="Their bookings will be cancelled." />
        <Field label="Reason (shown to members, optional)" htmlFor="cs_reason">
          <Input id="cs_reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Coach unwell — sorry for the short notice" maxLength={160} />
        </Field>
        <Checkbox checked={notify} onChange={(e) => setNotify(e.target.checked)} label="Email booked members" />
        <FormMessage state={result} />
        <div className="flex gap-2 pt-2">
          <Button variant="secondary" className="flex-1" onClick={onClose}>Keep class</Button>
          <Button variant="danger" className="flex-1" loading={pending} onClick={() => start(async () => setResult(await cancelSession(session.id, reason, notify)))}>Cancel class</Button>
        </div>
      </div>
    </Modal>
  );
}

export function ReinstateButton({ sessionId }: { sessionId: string }) {
  const [pending, start] = useTransition();
  const [r, setR] = useState<ActionState>(null);
  return (
    <span className="flex items-center gap-2">
      {r && !r.ok && <span className="text-[12px] text-bad">{r.message}</span>}
      <Button size="sm" variant="secondary" loading={pending} onClick={() => start(async () => setR(await reinstateSession(sessionId)))}>Reinstate</Button>
    </span>
  );
}

export function ClassTypeDialog({ value, onClose }: { value: ClassType | null; onClose: () => void }) {
  const [state, action, pending] = useActionState(saveClassType, null);
  if (state?.ok) return <Success message={state.message} onClose={onClose} />;
  return (
    <Modal open onClose={onClose} title={value ? "Edit class type" : "New class type"}>
      <ActionForm action={action} pending={pending} className="space-y-4">
        {value && <input type="hidden" name="id" value={value.id} />}
        <FormMessage state={state} />
        <Field label="Name" htmlFor="ct_name" error={state?.fieldErrors?.name}><Input id="ct_name" name="name" defaultValue={value?.name ?? ""} required /></Field>
        <Field label="Description" htmlFor="ct_desc"><Textarea id="ct_desc" name="description" rows={2} defaultValue={value?.description ?? ""} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Default length (minutes)" htmlFor="ct_dur"><Input id="ct_dur" name="default_duration_minutes" type="number" min={5} step={5} defaultValue={value?.duration ?? 60} /></Field>
          <Field label="Drop-in price (£)" htmlFor="ct_drop" hint="Shown on the website. Blank = no drop-ins." error={state?.fieldErrors?.drop_in_price}>
            <Input id="ct_drop" name="drop_in_price" type="number" min={0} step="0.01" inputMode="decimal" defaultValue={value?.dropInPence != null ? (value.dropInPence / 100).toFixed(2) : ""} />
          </Field>
        </div>
        <div className="flex gap-2 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <SubmitButton className="flex-1" pendingLabel="Saving…">Save</SubmitButton>
        </div>
      </ActionForm>
    </Modal>
  );
}
