"use client";

import { useActionState, useState, useTransition } from "react";
import { Check, MoreHorizontal, Pencil, Plus, Trash2, Trophy } from "lucide-react";
import { saveGoal, setGoalStatus, submitCheckIn } from "../actions";
import type { ActionState } from "@/lib/action-state";
import type { Tables } from "@/lib/database.types";
import { ActionForm } from "@/components/ui/action-form";
import { Button, SubmitButton } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { FormMessage, Notice } from "@/components/ui/notice";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import { GOAL_CATEGORIES, checkInSummary, goalCategoryLabel } from "@/lib/check-in";

type Goal = Tables<"member_goals">;
type CheckIn = Tables<"check_ins"> & { goal_progress: { goal_id: string; value: number }[] };

function ProteinDays({ defaultValue }: { defaultValue?: number | null }) {
  const [value, setValue] = useState<number | undefined>(defaultValue ?? undefined);
  return (
    <fieldset>
      <legend className="mb-2 flex w-full justify-between text-[13px] font-medium">
        <span>Days you hit your protein target</span>
        <span className="text-[12px] font-normal text-mute">out of 7</span>
      </legend>
      <div className="grid grid-cols-8 gap-1.5">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
          <label key={n} className="cursor-pointer">
            <input type="radio" name="protein_days" value={n} checked={value === n} onChange={() => setValue(n)} className="peer sr-only" required />
            <span className={cn(
              "tabular flex h-11 items-center justify-center rounded-xl text-[15px] font-semibold ring-1 transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2",
              value === n ? "bg-ink text-white ring-ink" : "bg-white text-graphite ring-line hover:ring-ink/30",
            )}>{n}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CheckInForm({ goals, existing, sessionsThisWeek }: { goals: Goal[]; existing: CheckIn | null; sessionsThisWeek: number }) {
  const [state, action, pending] = useActionState(submitCheckIn, null);
  const prev = new Map((existing?.goal_progress ?? []).map((g) => [g.goal_id, g.value]));
  const measurable = goals.filter((g) => g.target_value !== null);
  return (
    <ActionForm action={action} pending={pending} className="space-y-5">
      <FormMessage state={state} />
      {existing && !state && <Notice tone="info">You've checked in this week. You can update it until your coach replies.</Notice>}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Average daily steps" htmlFor="steps" error={state?.fieldErrors?.steps}>
          <Input id="steps" name="steps" inputMode="numeric" pattern="[0-9]*" placeholder="e.g. 8000" defaultValue={existing?.avg_daily_steps?.toString() ?? ""} required />
        </Field>
        <Field label="Water per day (litres)" htmlFor="water_litres" error={state?.fieldErrors?.water_litres}>
          <Input id="water_litres" name="water_litres" inputMode="decimal" placeholder="e.g. 2.5" defaultValue={existing?.water_litres?.toString() ?? ""} required />
        </Field>
        <Field label="Sessions completed" htmlFor="sessions" hint={`${sessionsThisWeek} booked with us this week`} error={state?.fieldErrors?.sessions}>
          <Input id="sessions" name="sessions" inputMode="numeric" pattern="[0-9]*" defaultValue={(existing?.sessions_completed ?? sessionsThisWeek).toString()} required />
        </Field>
      </div>
      <ProteinDays defaultValue={existing?.protein_days} />
      {measurable.length > 0 && (
        <div className="space-y-3 rounded-2xl bg-paper p-4 ring-1 ring-line">
          <p className="text-[13px] font-medium">Goal progress <span className="font-normal text-mute">— leave blank if no change</span></p>
          {measurable.map((g) => (
            <Field key={g.id} label={g.title} htmlFor={`goal_${g.id}`} hint={`Now ${g.current_value ?? g.start_value}${g.unit ? ` ${g.unit}` : ""} · target ${g.target_value}${g.unit ? ` ${g.unit}` : ""}`}>
              <Input id={`goal_${g.id}`} name={`goal_${g.id}`} inputMode="decimal" placeholder={String(g.current_value ?? g.start_value ?? "")} defaultValue={prev.get(g.id)?.toString() ?? ""} />
            </Field>
          ))}
        </div>
      )}
      <Field label="Body weight (kg) — optional" htmlFor="body_weight">
        <Input id="body_weight" name="body_weight" inputMode="decimal" placeholder="e.g. 78.4" defaultValue={existing?.body_weight_kg?.toString() ?? ""} className="max-w-40" />
      </Field>
      <Field label="Wins this week" htmlFor="wins"><Textarea id="wins" name="wins" rows={2} placeholder="A PB, a tough session finished, better food…" defaultValue={existing?.wins ?? ""} /></Field>
      <Field label="Anything you're finding tough?" htmlFor="struggles"><Textarea id="struggles" name="struggles" rows={2} placeholder="Niggles, motivation, time…" defaultValue={existing?.struggles ?? ""} /></Field>
      <SubmitButton size="lg" className="w-full sm:w-auto" pendingLabel="Sending…">{existing ? "Update check-in" : "Send check-in"}</SubmitButton>
    </ActionForm>
  );
}

export function CheckInSummary({ checkIn, goals }: { checkIn: CheckIn; goals: Goal[] }) {
  const names = new Map(goals.map((g) => [g.id, g]));
  return (
    <div className="space-y-4">
      <p className="tabular text-sm text-mute">{checkInSummary(checkIn)}</p>
      {checkIn.goal_progress.length > 0 && (
        <ul className="space-y-1 text-[14px]">
          {checkIn.goal_progress.map((gp) => <li key={gp.goal_id}>{names.get(gp.goal_id)?.title}: <span className="font-semibold">{gp.value}{names.get(gp.goal_id)?.unit ? ` ${names.get(gp.goal_id)?.unit}` : ""}</span></li>)}
        </ul>
      )}
      <div className="rounded-2xl bg-charcoal p-4 text-white">
        <p className="eyebrow text-white/50">Your coach</p>
        <p className="mt-2 text-[15px] leading-relaxed">{checkIn.coach_reply}</p>
      </div>
      <p className="text-[12px] text-mute">Next check-in opens on Monday.</p>
    </div>
  );
}

export function NewGoalButton({ variant = "secondary" }: { variant?: "primary" | "secondary" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} size="sm" onClick={() => setOpen(true)}><Plus className="size-4" /> New goal</Button>
      {open && <GoalDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function GoalDialog({ goal, onClose }: { goal?: Goal; onClose: () => void }) {
  const [state, action, pending] = useActionState(saveGoal, null);
  if (state?.ok) {
    return <Modal open onClose={onClose} title={goal ? "Goal updated" : "Goal added"}><p className="text-graphite">{state.message}</p><Button className="mt-6 w-full" onClick={onClose}>Done</Button></Modal>;
  }
  return (
    <Modal open onClose={onClose} title={goal ? "Edit goal" : "New goal"} description="Something specific works best — “Deadlift 100 kg” beats “get stronger”.">
      <ActionForm action={action} pending={pending} className="space-y-4">
        {goal && <input type="hidden" name="goal_id" value={goal.id} />}
        <FormMessage state={state} />
        <Field label="Goal" htmlFor="g_title" error={state?.fieldErrors?.title}><Input id="g_title" name="title" defaultValue={goal?.title} placeholder="e.g. Deadlift 100 kg" required /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Type" htmlFor="g_cat">
            <Select id="g_cat" name="category" defaultValue={goal?.category ?? "strength"}>
              {GOAL_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              {goal && !GOAL_CATEGORIES.some((c) => c.value === goal.category) && <option value={goal.category}>{goalCategoryLabel(goal.category)}</option>}
            </Select>
          </Field>
          <Field label="By (optional)" htmlFor="g_date"><Input id="g_date" name="target_date" type="date" defaultValue={goal?.target_date ?? ""} /></Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Starting at" htmlFor="g_start"><Input id="g_start" name="start_value" inputMode="decimal" defaultValue={goal?.start_value?.toString() ?? ""} placeholder="70" /></Field>
          <Field label="Target" htmlFor="g_target"><Input id="g_target" name="target_value" inputMode="decimal" defaultValue={goal?.target_value?.toString() ?? ""} placeholder="100" /></Field>
          <Field label="Unit" htmlFor="g_unit"><Input id="g_unit" name="unit" defaultValue={goal?.unit ?? ""} placeholder="kg" /></Field>
        </div>
        <p className="text-[12px] text-mute">Numbers are optional. If the target is lower than the start (e.g. a faster 5k time), we'll track it that way.</p>
        <div className="flex gap-2 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <SubmitButton className="flex-1" pendingLabel="Saving…">{goal ? "Save goal" : "Add goal"}</SubmitButton>
        </div>
      </ActionForm>
    </Modal>
  );
}

export function GoalActions({ goal }: { goal: Goal }) {
  const [menu, setMenu] = useState(false);
  const [edit, setEdit] = useState(false);
  const [pending, start] = useTransition();
  const [r, setR] = useState<ActionState>(null);
  const run = (s: "active" | "achieved" | "archived") => start(async () => { setR(await setGoalStatus(goal.id, s)); setMenu(false); });
  return (
    <div className="relative">
      <button type="button" aria-label={`Options for ${goal.title}`} aria-expanded={menu} onClick={() => setMenu((v) => !v)} disabled={pending}
        className="grid size-8 place-items-center rounded-full text-mute transition hover:bg-bone hover:text-ink">
        <MoreHorizontal className="size-4" />
      </button>
      {menu && (
        <div className="absolute right-0 top-9 z-20 w-48 overflow-hidden rounded-2xl bg-white py-1 text-[14px] shadow-lift ring-1 ring-line animate-fade-in">
          {goal.status === "active" ? (
            <>
              <button type="button" onClick={() => { setEdit(true); setMenu(false); }} className="flex w-full items-center gap-2.5 px-4 py-2.5 hover:bg-paper"><Pencil className="size-4" /> Edit</button>
              <button type="button" onClick={() => run("achieved")} className="flex w-full items-center gap-2.5 px-4 py-2.5 hover:bg-paper"><Trophy className="size-4" /> Mark achieved</button>
            </>
          ) : (
            <button type="button" onClick={() => run("active")} className="flex w-full items-center gap-2.5 px-4 py-2.5 hover:bg-paper"><Check className="size-4" /> Make active again</button>
          )}
          <button type="button" onClick={() => run("archived")} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-bad hover:bg-paper"><Trash2 className="size-4" /> Remove</button>
        </div>
      )}
      {r && !r.ok && <p className="absolute right-0 top-9 w-56 rounded-xl bg-bad-soft p-2 text-[12px] text-bad">{r.message}</p>}
      {edit && <GoalDialog goal={goal} onClose={() => setEdit(false)} />}
    </div>
  );
}
