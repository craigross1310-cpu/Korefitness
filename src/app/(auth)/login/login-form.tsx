"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "../actions";
import { Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/button";
import { FormMessage, Notice } from "@/components/ui/notice";
import { ActionForm } from "@/components/ui/action-form";

export function LoginForm({ next, linkExpired }: { next?: string; linkExpired?: boolean }) {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <>
      <p className="eyebrow">Members</p>
      <h1 className="mt-2 font-display text-3xl font-semibold uppercase">Welcome back</h1>
      <p className="mt-2 text-[15px] text-mute">Sign in to book classes and manage your membership.</p>

      <ActionForm action={action} pending={pending} className="mt-8 space-y-4">
        {linkExpired && <Notice tone="warn">That link has expired or was already used. Sign in, or request a new link.</Notice>}
        <FormMessage state={state} />
        <input type="hidden" name="next" value={next ?? ""} />
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="you@example.com" />
        </Field>
        <Field label={<span className="flex justify-between">Password <Link href="/forgot-password" className="font-normal text-mute underline-offset-4 hover:text-ink hover:underline">Forgot?</Link></span>} htmlFor="password">
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </Field>
        <SubmitButton size="lg" className="w-full" pendingLabel="Signing in…">Sign in</SubmitButton>
      </ActionForm>

      <p className="mt-8 text-center text-sm text-mute">
        New to KORE?{" "}
        <Link href="/signup" className="font-medium text-ink underline-offset-4 hover:underline">Create an account</Link>
      </p>
    </>
  );
}
