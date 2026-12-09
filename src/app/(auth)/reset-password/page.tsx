"use client";

import { useActionState } from "react";
import { setNewPassword } from "../actions";
import { Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/notice";
import { ActionForm } from "@/components/ui/action-form";

export default function ResetPasswordPage() {
  const [state, action, pending] = useActionState(setNewPassword, null);
  return (
    <>
      <h1 className="font-display text-3xl font-semibold uppercase">New password</h1>
      <p className="mt-2 text-[15px] text-mute">Choose a new password for your KORE account.</p>
      <ActionForm action={action} pending={pending} className="mt-8 space-y-4">
        <FormMessage state={state} />
        <Field label="New password" htmlFor="password" hint="At least 8 characters.">
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
        </Field>
        <Field label="Confirm password" htmlFor="confirm">
          <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
        </Field>
        <SubmitButton size="lg" className="w-full" pendingLabel="Saving…">Save and continue</SubmitButton>
      </ActionForm>
    </>
  );
}
