"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import { signIn } from "../actions";
import { Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/button";
import { FormMessage, Notice } from "@/components/ui/notice";
import { ActionForm } from "@/components/ui/action-form";

type DemoLogin = { label: string; hint: string; email: string; password: string };

export function LoginForm({ next, linkExpired, demo, packageName }: { next?: string; linkExpired?: boolean; demo?: DemoLogin[]; packageName?: string }) {
  const [state, action, pending] = useActionState(signIn, null);
  const formRef = useRef<HTMLDivElement>(null);
  const signInAs = (d: DemoLogin) => {
    const form = formRef.current?.querySelector("form");
    if (!form || pending) return;
    (form.elements.namedItem("email") as HTMLInputElement).value = d.email;
    (form.elements.namedItem("password") as HTMLInputElement).value = d.password;
    form.requestSubmit();
  };
  return (
    <>
      <p className="eyebrow">Members</p>
      <h1 className="mt-2 font-display text-3xl font-semibold uppercase">Welcome back</h1>
      <p className="mt-2 text-[15px] text-mute">Sign in to book classes and manage your membership.</p>

      {demo && (
        <div className="mt-8 rounded-3xl bg-charcoal p-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow text-white/50">Demo{packageName ? ` · ${packageName} package` : ""}</p>
            <Link href="/packages" className="text-[12px] text-white/60 underline-offset-4 hover:text-white hover:underline">Compare packages</Link>
          </div>
          <p className="mt-1.5 text-sm text-white/70">Explore the app with sample data — no sign-up needed.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {demo.map((d) => (
              <button key={d.email} type="button" disabled={pending} onClick={() => signInAs(d)}
                className="rounded-2xl bg-white px-4 py-3 text-left text-ink transition hover:bg-bone disabled:opacity-60">
                <span className="block text-sm font-semibold">{d.label}</span>
                <span className="block text-[12px] text-mute">{d.hint}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div ref={formRef}>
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
      </div>

      <p className="mt-8 text-center text-sm text-mute">
        New to KORE?{" "}
        <Link href="/signup" className="font-medium text-ink underline-offset-4 hover:underline">Create an account</Link>
      </p>
    </>
  );
}
