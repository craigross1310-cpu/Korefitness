"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset } from "../actions";
import { Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/notice";
import { ActionForm } from "@/components/ui/action-form";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  return (
    <>
      <h1 className="font-display text-3xl font-semibold uppercase">Reset password</h1>
      <p className="mt-2 text-[15px] text-mute">Enter your email and we&apos;ll send you a secure reset link.</p>
      <ActionForm action={action} pending={pending} className="mt-8 space-y-4">
        <FormMessage state={state} />
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <SubmitButton size="lg" className="w-full" pendingLabel="Sending…">Send reset link</SubmitButton>
      </ActionForm>
      <p className="mt-8 text-center text-sm text-mute">
        <Link href="/login" className="font-medium text-ink hover:underline">Back to sign in</Link>
      </p>
    </>
  );
}
