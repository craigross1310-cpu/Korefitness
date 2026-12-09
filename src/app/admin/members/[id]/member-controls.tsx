"use client";

import { useActionState, useState, useTransition } from "react";
import type { Tables } from "@/lib/database.types";
import type { ActionState } from "@/lib/action-state";
import { adminRemoveBooking, cancelMemberMembership, changeMemberPlan, resendInvite, setMemberStatus, updateMember } from "../../actions";
import { Button, SubmitButton } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { FormMessage } from "@/components/ui/notice";
import { ActionForm } from "@/components/ui/action-form";

export function MemberDetailsForm({ profile }: { profile: Tables<"profiles"> }) {
  const [state, action, pending] = useActionState(updateMember, null);
  return (
    <ActionForm action={action} pending={pending} className="space-y-4">
      <input type="hidden" name="user_id" value={profile.id} />
      <input type="hidden" name="status" value={profile.status} />
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="full_name"><Input id="full_name" name="full_name" defaultValue={profile.full_name} /></Field>
        <Field label="Mobile" htmlFor="phone"><Input id="phone" name="phone" defaultValue={profile.phone ?? ""} /></Field>
        <Field label="Emergency contact" htmlFor="ecn"><Input id="ecn" name="emergency_contact_name" defaultValue={profile.emergency_contact_name ?? ""} /></Field>
        <Field label="Emergency phone" htmlFor="ecp"><Input id="ecp" name="emergency_contact_phone" defaultValue={profile.emergency_contact_phone ?? ""} /></Field>
      </div>
      <Field label="Private notes" htmlFor="notes" hint="Injuries, preferences, anything useful. Only you can see this.">
        <Textarea id="notes" name="admin_notes" rows={3} defaultValue={profile.admin_notes ?? ""} />
      </Field>
      <SubmitButton variant="secondary" pendingLabel="Saving…">Save details</SubmitButton>
    </ActionForm>
  );
}

function useRun() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>(null);
  return { pending, result, run: (fn: () => Promise<ActionState>) => start(async () => setResult(await fn())) };
}

export function MemberStatusButton({ userId, status }: { userId: string; status: "active" | "suspended" }) {
  const { pending, result, run } = useRun();
  const [confirm, setConfirm] = useState(false);
  if (status === "active" && !confirm) return <Button variant="danger" size="sm" onClick={() => setConfirm(true)}>Suspend</Button>;
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        {confirm && <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Back</Button>}
        <Button size="sm" variant={status === "active" ? "danger" : "primary"} loading={pending} onClick={() => run(() => setMemberStatus(userId, status === "active" ? "suspended" : "active"))}>
          {status === "active" ? "Confirm suspend" : "Reactivate"}
        </Button>
      </div>
      {result && !result.ok && <p className="text-[12px] text-bad">{result.message}</p>}
    </div>
  );
}

export function ResendInviteButton({ email }: { email: string }) {
  const { pending, result, run } = useRun();
  return (
    <div className="flex flex-col items-end gap-1">
      <Button size="sm" variant="secondary" loading={pending} onClick={() => run(() => resendInvite(email))}>Send password link</Button>
      {result?.message && <p className={result.ok ? "text-[12px] text-ok" : "text-[12px] text-bad"}>{result.ok ? "Sent" : result.message}</p>}
    </div>
  );
}

export function RemoveBookingButton({ bookingId }: { bookingId: string }) {
  const { pending, result, run } = useRun();
  if (result?.ok) return <span className="text-[12px] text-mute">Removed</span>;
  return <Button size="sm" variant="ghost" className="text-bad" loading={pending} onClick={() => run(() => adminRemoveBooking(bookingId, true))}>Remove</Button>;
}

export function MembershipControls({ userId, currentPlanId, isStripe, hasLive, cancelScheduled, plans }: {
  userId: string; currentPlanId: string | null; isStripe: boolean; hasLive: boolean; cancelScheduled: boolean; plans: { id: string; label: string }[];
}) {
  const { pending, result, run } = useRun();
  const [planId, setPlanId] = useState(currentPlanId ?? plans[0]?.id ?? "");
  const [cancelMode, setCancelMode] = useState<null | "end" | "now">(null);

  return (
    <div className="space-y-4 border-t border-line pt-5">
      <FormMessage state={result} />
      <Field label={hasLive ? "Change membership" : "Give membership (paid directly)"} htmlFor="plan">
        <div className="flex gap-2">
          <Select id="plan" value={planId} onChange={(e) => setPlanId(e.target.value)} className="flex-1">
            {plans.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </Select>
          <Button loading={pending} disabled={planId === currentPlanId} onClick={() => run(() => changeMemberPlan(userId, planId))}>{hasLive ? "Change" : "Add"}</Button>
        </div>
      </Field>
      {isStripe && hasLive && <p className="text-[12px] text-mute">Card members are charged or credited the pro-rated difference on their next bill.</p>}

      {hasLive && !cancelMode && (
        <Button variant="danger" size="sm" className="w-full" onClick={() => setCancelMode(isStripe && !cancelScheduled ? "end" : "now")}>Cancel membership</Button>
      )}
      {cancelMode && (
        <div className="space-y-3 rounded-xl bg-paper p-4">
          <p className="text-sm font-semibold">Cancel this membership?</p>
          {isStripe ? (
            <div className="space-y-2 text-[13px]">
              <label className="flex items-start gap-2"><input type="radio" checked={cancelMode === "end"} onChange={() => setCancelMode("end")} disabled={cancelScheduled} className="mt-1 accent-ink" /> At the end of the billing period (recommended){cancelScheduled && " — already scheduled"}</label>
              <label className="flex items-start gap-2"><input type="radio" checked={cancelMode === "now"} onChange={() => setCancelMode("now")} className="mt-1 accent-ink" /> Immediately — booking access stops now</label>
            </div>
          ) : <p className="text-[13px] text-mute">Booking access stops immediately.</p>}
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setCancelMode(null)}>Back</Button>
            <Button size="sm" variant="danger" loading={pending} onClick={() => run(async () => { const r = await cancelMemberMembership(userId, cancelMode === "now"); setCancelMode(null); return r; })}>Confirm cancellation</Button>
          </div>
        </div>
      )}
    </div>
  );
}
