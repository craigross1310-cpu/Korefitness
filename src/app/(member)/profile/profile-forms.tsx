"use client";

import { useActionState } from "react";
import type { Tables } from "@/lib/database.types";
import { changePassword, updateEmail, updateProfile } from "../actions";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/notice";
import { ActionForm } from "@/components/ui/action-form";

export function DetailsForm({ profile }: { profile: Tables<"profiles"> }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <ActionForm action={action} pending={pending} className="space-y-4">
      <FormMessage state={state} />
      <Field label="Full name" htmlFor="full_name" error={fe.full_name}>
        <Input id="full_name" name="full_name" defaultValue={profile.full_name} autoComplete="name" required />
      </Field>
      <Field label="Mobile" htmlFor="phone">
        <Input id="phone" name="phone" type="tel" defaultValue={profile.phone ?? ""} autoComplete="tel" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Emergency contact" htmlFor="emergency_contact_name">
          <Input id="emergency_contact_name" name="emergency_contact_name" defaultValue={profile.emergency_contact_name ?? ""} />
        </Field>
        <Field label="Emergency phone" htmlFor="emergency_contact_phone">
          <Input id="emergency_contact_phone" name="emergency_contact_phone" type="tel" defaultValue={profile.emergency_contact_phone ?? ""} />
        </Field>
      </div>
      <Checkbox
        name="notify_email"
        defaultChecked={profile.notify_email}
        label="Email me booking and membership updates"
        description="Confirmations, class changes, waiting list and payment notices."
      />
      <SubmitButton pendingLabel="Saving…">Save details</SubmitButton>
    </ActionForm>
  );
}

export function EmailForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(updateEmail, null);
  return (
    <ActionForm action={action} pending={pending} className="space-y-4">
      <FormMessage state={state} />
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" defaultValue={email} autoComplete="email" required />
      </Field>
      <SubmitButton variant="secondary" pendingLabel="Sending…">Change email</SubmitButton>
    </ActionForm>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <ActionForm action={action} pending={pending} resetOnSuccess={state} className="space-y-4">
      <FormMessage state={state} />
      <Field label="New password" htmlFor="password" error={state?.fieldErrors?.password}>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <Field label="Confirm new password" htmlFor="confirm" error={state?.fieldErrors?.confirm}>
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
      </Field>
      <SubmitButton variant="secondary" pendingLabel="Updating…">Update password</SubmitButton>
    </ActionForm>
  );
}
