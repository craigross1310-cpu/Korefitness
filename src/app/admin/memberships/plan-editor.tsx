"use client";

import { useActionState, useState } from "react";
import { Pencil, PoundSterling } from "lucide-react";
import type { Tables } from "@/lib/database.types";
import { changePrice, updatePlan } from "../actions";
import { WEEKDAYS, billingPeriod, describeAccess, formatMoney } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button, SubmitButton } from "@/components/ui/button";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { FormMessage, Notice } from "@/components/ui/notice";
import { Modal } from "@/components/ui/modal";
import { ActionForm } from "@/components/ui/action-form";

type Plan = Tables<"membership_plans">;
type ClassOption = { id: string; name: string };

export function PlanEditor({ plan, stats, stripeReady, classes }: { plan: Plan; stats: { active: number; pastDue: number; cancelled: number }; stripeReady: boolean; classes: ClassOption[] }) {
  const [edit, setEdit] = useState(false);
  const [price, setPrice] = useState(false);
  return (
    <article className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-line shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{plan.tagline ?? "Membership"}</p>
          <h2 className="mt-1.5 font-display text-xl font-semibold uppercase">{plan.name}</h2>
        </div>
        <div className="flex flex-col items-end gap-1">
          {plan.is_active ? <Badge tone="ok">Open to join</Badge> : <Badge tone="neutral">Hidden</Badge>}
          {plan.is_featured && <Badge tone="dark">Featured</Badge>}
        </div>
      </div>
      <p className="mt-4 tabular font-display text-3xl font-semibold">{formatMoney(plan.price_pence, plan.currency, { compact: true })}<span className="text-sm font-normal text-mute"> / {billingPeriod(plan)}</span></p>
      <p className="mt-1 text-[13px] text-mute">{describeAccess(plan, new Map(classes.map((c) => [c.id, c.name])))}</p>
      <ul className="mt-4 flex-1 space-y-1 text-[13px] text-graphite">
        {plan.features.map((f) => <li key={f}>· {f}</li>)}
      </ul>
      <dl className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-paper p-3 text-center">
        <div><dt className="text-[11px] text-mute">Active</dt><dd className="tabular font-semibold">{stats.active}</dd></div>
        <div><dt className="text-[11px] text-mute">Past due</dt><dd className="tabular font-semibold">{stats.pastDue}</dd></div>
        <div><dt className="text-[11px] text-mute">Cancelled</dt><dd className="tabular font-semibold">{stats.cancelled}</dd></div>
      </dl>
      <div className="mt-5 flex gap-2">
        <Button variant="secondary" size="sm" className="flex-1" onClick={() => setEdit(true)}><Pencil className="size-3.5" /> Edit details</Button>
        <Button variant="secondary" size="sm" className="flex-1" onClick={() => setPrice(true)}><PoundSterling className="size-3.5" /> Change price</Button>
      </div>
      {edit && <EditPlanDialog plan={plan} classes={classes} onClose={() => setEdit(false)} />}
      {price && <PriceDialog plan={plan} subscribers={stats.active + stats.pastDue} stripeReady={stripeReady} onClose={() => setPrice(false)} />}
    </article>
  );
}

function EditPlanDialog({ plan, classes, onClose }: { plan: Plan; classes: ClassOption[]; onClose: () => void }) {
  const [state, action, pending] = useActionState(updatePlan, null);
  const [all, setAll] = useState(plan.access_all_classes);
  if (state?.ok) {
    return <Modal open onClose={onClose} title="Saved"><p className="text-graphite">{state.message}</p><Button className="mt-6 w-full" onClick={onClose}>Done</Button></Modal>;
  }
  return (
    <Modal open onClose={onClose} wide title={`Edit ${plan.name}`} description="Changes show on the website and member app straight away.">
      <ActionForm action={action} pending={pending} className="space-y-4">
        <input type="hidden" name="plan_id" value={plan.id} />
        <FormMessage state={state} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="pe_name" error={state?.fieldErrors?.name}><Input id="pe_name" name="name" defaultValue={plan.name} required /></Field>
          <Field label="Tagline" htmlFor="pe_tag"><Input id="pe_tag" name="tagline" defaultValue={plan.tagline ?? ""} /></Field>
        </div>
        <Field label="Description" htmlFor="pe_desc"><Textarea id="pe_desc" name="description" rows={2} defaultValue={plan.description ?? ""} /></Field>
        <Field label="What's included" htmlFor="pe_feat" hint="One item per line."><Textarea id="pe_feat" name="features" rows={4} defaultValue={plan.features.join("\n")} /></Field>
        <fieldset className="space-y-3 rounded-2xl bg-paper p-4">
          <legend className="sr-only">Class access</legend>
          <p className="text-[13px] font-medium">Which classes can members on this plan book?</p>
          <Checkbox name="access_all_classes" checked={all} onChange={(e) => setAll(e.target.checked)} label="Every class type, any day" />
          {!all && classes.length > 1 && (
            <div className="space-y-2">
              <p className="text-[12px] font-medium text-mute">Class types <span className="font-normal">(none ticked = all types)</span></p>
              <div className="flex flex-wrap gap-2">
                {classes.map((c) => (
                  <label key={c.id} className="cursor-pointer">
                    <input type="checkbox" name="class_id" value={c.id} defaultChecked={plan.allowed_class_ids.includes(c.id)} className="peer sr-only" />
                    <span className="block rounded-full bg-white px-3.5 py-2 text-[13px] font-medium ring-1 ring-line transition peer-checked:bg-ink peer-checked:text-white peer-checked:ring-ink peer-focus-visible:outline-2">{c.name}</span>
                  </label>
                ))}
              </div>
              <p className="text-[12px] font-medium text-mute">Days</p>
            </div>
          )}
          {!all && (
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((d) => (
                <label key={d.iso} className="cursor-pointer">
                  <input type="checkbox" name="weekday" value={d.iso} defaultChecked={plan.allowed_weekdays.includes(d.iso)} className="peer sr-only" />
                  <span className="block rounded-full bg-white px-3.5 py-2 text-[13px] font-medium ring-1 ring-line transition peer-checked:bg-ink peer-checked:text-white peer-checked:ring-ink peer-focus-visible:outline-2">{d.short}</span>
                </label>
              ))}
            </div>
          )}
          <p className="text-[12px] text-mute">Applies to bookings made from now on. Existing bookings are kept.</p>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Sessions per week" htmlFor="pe_spw" hint="Blank = no limit. Counted Monday to Sunday."><Input id="pe_spw" name="sessions_per_week" type="number" min={1} max={21} defaultValue={plan.sessions_per_week ?? ""} /></Field>
          <Field label="Display order" htmlFor="pe_sort"><Input id="pe_sort" name="sort_order" type="number" defaultValue={plan.sort_order} /></Field>
        </div>
        <p className="text-[12px] text-mute">Billed every {billingPeriod(plan)}. To change the billing period, contact your developer, as it affects existing members&apos; payments.</p>
        <div className="space-y-3">
          <Checkbox name="is_active" defaultChecked={plan.is_active} label="Open to new members" description="Untick to hide it from sign-up. Existing members keep it." />
          <Checkbox name="is_featured" defaultChecked={plan.is_featured} label="Feature this membership" description="Shown in the dark highlighted card." />
        </div>
        <div className="flex gap-2 border-t border-line pt-5">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <SubmitButton className="flex-1" pendingLabel="Saving…">Save membership</SubmitButton>
        </div>
      </ActionForm>
    </Modal>
  );
}

function PriceDialog({ plan, subscribers, stripeReady, onClose }: { plan: Plan; subscribers: number; stripeReady: boolean; onClose: () => void }) {
  const [state, action, pending] = useActionState(changePrice, null);
  const [migrate, setMigrate] = useState(false);
  if (state?.ok) {
    return <Modal open onClose={onClose} title="Price updated"><p className="text-graphite">{state.message}</p><Button className="mt-6 w-full" onClick={onClose}>Done</Button></Modal>;
  }
  return (
    <Modal open onClose={onClose} title={`Change ${plan.name} price`} description={`Currently ${formatMoney(plan.price_pence, plan.currency)} every ${billingPeriod(plan)}.`}>
      <ActionForm action={action} pending={pending} className="space-y-4">
        <input type="hidden" name="plan_id" value={plan.id} />
        <FormMessage state={state} />
        <Field label={`New price per ${billingPeriod(plan)} (£)`} htmlFor="pr_price" error={state?.fieldErrors?.price}>
          <Input id="pr_price" name="price" type="number" min={1} step="0.01" inputMode="decimal" defaultValue={(plan.price_pence / 100).toFixed(2)} required />
        </Field>
        <Notice tone="info">New members pay the new price straight away. <strong>Existing members keep their current price</strong> unless you choose otherwise below.</Notice>
        {subscribers > 0 && (
          <Checkbox name="migrate_existing" checked={migrate} onChange={(e) => setMigrate(e.target.checked)}
            label={`Also move my ${subscribers} existing member${subscribers === 1 ? "" : "s"} to the new price`}
            description="Takes effect from each member's next billing date — no extra charge now. Let them know before you do this." />
        )}
        {migrate && <Notice tone="warn">Existing members will be billed the new amount from their next renewal.</Notice>}
        {!stripeReady && <Notice tone="warn">Stripe isn't connected yet, so this only changes the price shown in the app.</Notice>}
        <Checkbox name="confirm" label="I understand and want to change the price" />
        <div className="flex gap-2 pt-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <SubmitButton className="flex-1" pendingLabel="Updating…">Change price</SubmitButton>
        </div>
      </ActionForm>
    </Modal>
  );
}
