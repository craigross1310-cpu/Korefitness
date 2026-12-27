"use client";

import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import { isDemo } from "@/lib/config";
import { demoLogin } from "@/lib/demo/login";
import { buttonClass, Notice } from "../ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, { error: "", email: isDemo ? demoLogin.email : "" });
  return (
    <form action={action} className="grid gap-5">
      <div>
        <h1 className="display text-5xl text-navy-900">Sign in</h1>
        <p className="mt-3 text-muted">Manage enquiries, bookings and your calendar.</p>
      </div>
      {isDemo && <Notice><strong className="font-semibold">Demo access.</strong> The details are filled in for you. Just press Sign in.</Notice>}
      {state.error && <Notice tone="bad">{state.error}</Notice>}
      <div>
        <label htmlFor="email" className="mb-1.5 block font-semibold text-navy-900">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state.email} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block font-semibold text-navy-900">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" defaultValue={isDemo ? demoLogin.password : ""} className="field" />
      </div>
      <button disabled={pending} className={buttonClass("navy")}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
