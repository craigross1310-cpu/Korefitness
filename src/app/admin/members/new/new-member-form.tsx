"use client";

import { useActionState } from "react";
import { createMember } from "../../actions";
import { Field, Input, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/button";
import { FormMessage, Notice } from "@/components/ui/notice";
import { ActionForm } from "@/components/ui/action-form";

export function NewMemberForm({ plans }: { plans: { id: string; label: string }[] }) {
  const [state, action, pending] = useActionState(createMember, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <ActionForm action={action} pending={pending} className="space-y-5">
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="full_name" error={fe.full_name}><Input id="full_name" name="full_name" required /></Field>
        <Field label="Email" htmlFor="email" error={fe.email}><Input id="email" name="email" type="email" required /></Field>
        <Field label="Mobile (optional)" htmlFor="phone"><Input id="phone" name="phone" type="tel" /></Field>
        <Field label="Membership" htmlFor="plan_id" hint="Choose a plan if they pay you directly (cash or bank transfer).">
          <Select id="plan_id" name="plan_id" defaultValue="">
            <option value="">None — they&apos;ll sign up and pay online</option>
            {plans.map((p) => <option key={p.id} value={p.id}>{p.label} (paid directly)</option>)}
          </Select>
        </Field>
      </div>
      <Notice tone="info">Members who pay by card should choose their membership themselves in the app, so Stripe can take payment securely.</Notice>
      <SubmitButton size="lg" pendingLabel="Creating member…">Create member & send invite</SubmitButton>
    </ActionForm>
  );
}
