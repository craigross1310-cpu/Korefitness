import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { billingPeriod, formatMoney } from "@/lib/format";
import { SignupForm } from "./signup-form";
import { getGymSettings } from "@/lib/data/public";
import { noticeLabel } from "@/lib/billing/notice";

export const metadata: Metadata = { title: "Join KORE" };

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const sp = await searchParams;
  const slug = typeof sp.plan === "string" ? sp.plan : undefined;
  let plan: { slug: string; name: string; price: string } | undefined;
  if (slug) {
    const supabase = await createClient();
    const { data } = await supabase.from("membership_plans").select("slug, name, price_pence, currency, billing_interval, billing_interval_count").eq("slug", slug).eq("is_active", true).maybeSingle();
    if (data) plan = { slug: data.slug, name: data.name, price: `${formatMoney(data.price_pence, data.currency, { compact: true })} / ${billingPeriod(data)}` };
  }
  const settings = await getGymSettings();
  return <SignupForm plan={plan} notice={noticeLabel(settings?.cancellation_notice_days ?? 0)} />;
}
