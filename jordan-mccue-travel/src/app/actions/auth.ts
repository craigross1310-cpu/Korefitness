"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDemo } from "@/lib/config";
import { DEMO_COOKIE, demoLogin } from "@/lib/demo/login";
import { supabaseServer } from "@/lib/supabase/server";

export type LoginState = { error: string; email: string };

export async function signIn(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const wrong = { error: "That email and password don’t match. Please try again.", email };

  if (isDemo) {
    if (email !== demoLogin.email || password !== demoLogin.password) return wrong;
    (await cookies()).set(DEMO_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
  } else {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return wrong;
    const { data: admin } = await supabase.rpc("is_admin");
    if (admin !== true) {
      await supabase.auth.signOut();
      return wrong;
    }
  }
  redirect("/admin");
}

export async function signOut() {
  if (isDemo) (await cookies()).delete(DEMO_COOKIE);
  else await (await supabaseServer()).auth.signOut();
  redirect("/admin/login");
}
