"use client";

import Link from "next/link";
import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { signUp } from "../actions";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/notice";
import { ActionForm } from "@/components/ui/action-form";

export function SignupForm({ plan, notice }: { plan?: { slug: string; name: string; price: string }; notice?: string | null }) {
  const [state, action, pending] = useActionState(signUp, null);

  if (state?.ok) {
    return (
      <div className="text-center animate-fade-up">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-ink text-white">
          <MailCheck className="size-6" strokeWidth={1.6} />
        </div>
        <h1 className="mt-6 font-display text-2xl font-semibold uppercase">Check your inbox</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-mute">{state.message}</p>
        <p className="mt-8 text-sm text-mute">
          Already confirmed? <Link href="/login" className="font-medium text-ink hover:underline">Sign in</Link>
        </p>
      </div>
    );
  }

  const fe = state?.fieldErrors ?? {};
  return (
    <>
      <p className="eyebrow">Step 1 of 2 · Your account</p>
      <h1 className="mt-2 font-display text-3xl font-semibold uppercase">Join KORE</h1>
      <p className="mt-2 text-[15px] text-mute">
        {plan ? (
          <>Create your account, then pay securely for <span className="font-medium text-ink">{plan.name}</span> ({plan.price}).</>
        ) : (
          "Create your account, then choose your membership."
        )}
      </p>

      <ActionForm action={action} pending={pending} className="mt-8 space-y-4" noValidate>
        <FormMessage state={state} />
        <input type="hidden" name="plan" value={plan?.slug ?? ""} />
        <Field label="Full name" htmlFor="full_name" error={fe.full_name}>
          <Input id="full_name" name="full_name" autoComplete="name" required aria-invalid={!!fe.full_name} />
        </Field>
        <Field label="Email" htmlFor="email" error={fe.email}>
          <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required aria-invalid={!!fe.email} />
        </Field>
        <Field label="Mobile (optional)" htmlFor="phone" hint="Only used by KORE to contact you about classes.">
          <Input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" />
        </Field>
        <Field label="Password" htmlFor="password" error={fe.password} hint="At least 8 characters.">
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} aria-invalid={!!fe.password} />
        </Field>
        <Checkbox name="terms" label="I agree to the membership terms" description={notice ? `Rolling membership. Cancel from your account with ${notice}.` : "Rolling membership. Cancel any time from your account."} />
        <SubmitButton size="lg" className="w-full" pendingLabel="Creating account…">Continue</SubmitButton>
      </ActionForm>

      <p className="mt-8 text-center text-sm text-mute">
        Already a member? <Link href="/login" className="font-medium text-ink underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </>
  );
}
