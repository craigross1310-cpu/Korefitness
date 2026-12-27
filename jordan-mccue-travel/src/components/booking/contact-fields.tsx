"use client";

import Link from "next/link";
import type { Contact } from "@/lib/types";
import type { FieldErrors } from "@/lib/validation";
import { CheckLine, TextField } from "../ui";

export function ContactFields({ value, patch, errors }: { value: Contact; patch: (p: Partial<Contact>) => void; errors: FieldErrors }) {
  return (
    <>
      <TextField name="fullName" label="Full name" autoComplete="name" value={value.fullName} onValue={(fullName) => patch({ fullName })} error={errors.fullName} />
      <div className="grid gap-8 sm:grid-cols-2 sm:gap-5">
        <TextField name="email" label="Email address" type="email" inputMode="email" autoComplete="email" value={value.email} onValue={(email) => patch({ email })} error={errors.email} />
        <TextField name="phone" label="Phone number" type="tel" inputMode="tel" autoComplete="tel" value={value.phone} onValue={(phone) => patch({ phone })} error={errors.phone} />
      </div>
    </>
  );
}

export function Consent({ checked, onChecked, error, purpose }: { checked: boolean; onChecked: (v: boolean) => void; error?: string; purpose: string }) {
  return (
    <CheckLine name="consent" checked={checked} onChecked={onChecked} error={error}>
      I’m happy for my details to be used to {purpose}, as described in the{" "}
      <Link href="/privacy" target="_blank" className="font-semibold text-navy-900 underline underline-offset-4">privacy notice</Link>.
    </CheckLine>
  );
}
