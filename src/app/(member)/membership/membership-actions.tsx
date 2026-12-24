"use client";

import { useActionState, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cancelMembership, changePlan, resumeMembership } from "../actions";
import { Button, SubmitButton } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/notice";
import { formatDate } from "@/lib/format";
import { ActionForm } from "@/components/ui/action-form";

export function ChangePlanButton({ plan, featured, upgrade }: { plan: { slug: string; name: string; price: string }; featured: boolean; upgrade: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(changePlan, null);
  if (state?.ok) return <FormMessage state={state} />;
  if (!open)
    return (
      <Button size="lg" variant={featured ? "inverse" : "secondary"} className="w-full" onClick={() => setOpen(true)}>
        {upgrade ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />} Switch to {plan.name}
      </Button>
    );
  return (
    <ActionForm action={action} pending={pending} className="space-y-3 animate-fade-in">
      <input type="hidden" name="plan" value={plan.slug} />
      <p className={featured ? "text-[13px] text-white/70" : "text-[13px] text-mute"}>
        Switch to {plan.name} at {plan.price}? The change is immediate and any price difference is pro-rated on your next bill.
      </p>
      <FormMessage state={state} />
      <div className="flex gap-2">
        <Button type="button" variant={featured ? "outline-inverse" : "ghost"} onClick={() => setOpen(false)}>Back</Button>
        <SubmitButton variant={featured ? "inverse" : "primary"} className="flex-1" pendingLabel="Switching…">Confirm switch</SubmitButton>
      </div>
    </ActionForm>
  );
}

export function CancelMembershipButton({ endsOn, notice }: { endsOn: string | null; notice?: string | null }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(cancelMembership, null);
  if (state?.ok) return <FormMessage state={state} />;
  if (!open) return <Button variant="ghost" className="w-full text-mute" onClick={() => setOpen(true)}>Cancel membership</Button>;
  return (
    <ActionForm action={action} pending={pending} className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-line animate-fade-in">
      <p className="text-sm font-semibold">Cancel your membership?</p>
      <p className="text-[13px] text-mute">
        {notice ? `Memberships need ${notice}. ` : ""}Your membership will end{endsOn ? ` on ${formatDate(endsOn)}` : " at the end of this billing period"}
        {notice ? ", and payments due before then are still taken" : " and you won't be charged again"}. You can keep booking until then.
      </p>
      <FormMessage state={state} />
      <div className="flex gap-2">
        <Button type="button" variant="secondary" className="flex-1" onClick={() => setOpen(false)}>Keep membership</Button>
        <SubmitButton variant="danger" className="flex-1" pendingLabel="Cancelling…">Yes, cancel</SubmitButton>
      </div>
    </ActionForm>
  );
}

export function ResumeMembershipButton() {
  const [state, action, pending] = useActionState(resumeMembership, null);
  return (
    <ActionForm action={action} pending={pending} className="space-y-2">
      <FormMessage state={state} />
      {!state?.ok && <SubmitButton className="w-full" pendingLabel="Resuming…">Resume membership</SubmitButton>}
    </ActionForm>
  );
}
