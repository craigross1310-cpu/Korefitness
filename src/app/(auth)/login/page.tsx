import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { getTier, TIER_INFO } from "@/lib/tier";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const error = typeof sp.error === "string" ? sp.error : undefined;
  // DEMO_MODE=1 (server-only) shows one-tap demo logins. Only for a demo project
  // seeded with supabase/demo/seed.sql — never set it in production.
  const demo = process.env.DEMO_MODE === "1"
    ? [
        { label: "View as owner", hint: "Dashboard, schedule, members", email: "owner@kore.test", password: "KoreOwner123!" },
        { label: "View as member", hint: "Book classes, membership", email: "member@kore.test", password: "KoreMember123!" },
      ]
    : undefined;
  return <LoginForm next={next} linkExpired={error === "link_expired"} demo={demo} packageName={TIER_INFO[getTier()].name} />;
}
