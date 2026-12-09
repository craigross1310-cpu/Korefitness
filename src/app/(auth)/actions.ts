"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { fail, ok, type ActionState } from "@/lib/action-state";

const safeNext = (v: FormDataEntryValue | null, fallback = "/dashboard") => {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
};

export async function signIn(_: ActionState, form: FormData): Promise<ActionState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return fail("Enter your email and password.");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (/confirm/i.test(error.message)) return fail("Please confirm your email first — check your inbox for the link.");
    return fail("That email and password don't match. Try again or reset your password.");
  }
  const requested = form.get("next");
  if (typeof requested === "string" && requested) redirect(safeNext(requested));
  // No specific destination: owners go to their dashboard, members to theirs.
  const { data: isAdmin } = await supabase.rpc("is_admin");
  redirect(isAdmin ? "/admin" : "/dashboard");
}

const signUpSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: z.string().trim().max(40).optional(),
  password: z.string().min(8, "Use at least 8 characters"),
});

export async function signUp(_: ActionState, form: FormData): Promise<ActionState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return fail("Please check the highlighted fields.", Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
  }
  if (form.get("terms") !== "on") return fail("Please accept the membership terms to continue.", { terms: "Required" });

  const plan = String(form.get("plan") ?? "");
  const next = plan ? `/membership?plan=${encodeURIComponent(plan)}` : "/membership";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.full_name, phone: parsed.data.phone || null },
      emailRedirectTo: `${env.siteUrl}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    if (/registered|exists/i.test(error.message)) return fail("An account with this email already exists. Sign in instead.");
    return fail(error.message);
  }
  if (data.session) redirect(next); // email confirmation disabled
  return ok(`We've sent a confirmation link to ${parsed.data.email}. Open it to finish setting up your account.`);
}

export async function requestPasswordReset(_: ActionState, form: FormData): Promise<ActionState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!z.string().email().safeParse(email).success) return fail("Enter a valid email address.");
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${env.siteUrl}/auth/confirm?next=/reset-password` });
  // Same response whether or not the account exists.
  return ok("If there's an account for that email, a reset link is on its way.");
}

export async function setNewPassword(_: ActionState, form: FormData): Promise<ActionState> {
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return fail("Use at least 8 characters.");
  if (password !== String(form.get("confirm") ?? "")) return fail("Passwords don't match.");
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return fail("Choose a password you haven't used before.");
    if (error.code === "weak_password") return fail("That password is too easy to guess. Try a longer one.");
    return fail("Your link has expired. Request a new one from the sign-in page.");
  }
  redirect("/dashboard");
}
