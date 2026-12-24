import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatMoney } from "@/lib/format";
import { isStripeConfigured } from "@/lib/env";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { membershipStatus } from "@/components/member/membership-status";
import { PlanEditor } from "./plan-editor";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Memberships" };

export default async function MembershipsAdminPage({ searchParams }: PageProps<"/admin/memberships">) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = sp.tab === "cancelled" ? "cancelled" : "active";
  const supabase = await createClient();
  const [{ data: plans }, { data: subs }, { data: classes }] = await Promise.all([
    supabase.from("membership_plans").select("*").order("sort_order"),
    supabase.from("subscriptions").select("id, status, provider, price_pence, cancel_at_period_end, current_period_end, canceled_at, started_at, updated_at, plan_id, user_id, profiles(full_name, email)").order("updated_at", { ascending: false }).limit(500),
    supabase.from("classes").select("id, name").eq("is_active", true).order("name"),
  ]);
  const count = (planId: string, f: (s: NonNullable<typeof subs>[number]) => boolean) => (subs ?? []).filter((s) => s.plan_id === planId && f(s)).length;
  const isLive = (s: { status: string }) => ["active", "trialing", "past_due", "unpaid"].includes(s.status);
  const list = (subs ?? []).filter((s) => (tab === "active" ? isLive(s) : s.status === "canceled" || s.cancel_at_period_end));
  const planName = new Map((plans ?? []).map((p) => [p.id, p.name]));

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Memberships" title="Memberships" description="Edit what each membership includes, its price and whether it's open to new members." />

      <div className="grid gap-5 xl:grid-cols-3">
        {(plans ?? []).map((p) => (
          <PlanEditor
            key={p.id}
            plan={p}
            stats={{ active: count(p.id, (s) => ["active", "trialing"].includes(s.status)), pastDue: count(p.id, (s) => ["past_due", "unpaid"].includes(s.status)), cancelled: count(p.id, (s) => s.status === "canceled") }}
            stripeReady={isStripeConfigured()}
            classes={classes ?? []}
          />
        ))}
      </div>

      <Card>
        <CardHeader
          title="Subscriptions"
          action={
            <div className="inline-flex rounded-full bg-paper p-1 ring-1 ring-line">
              {(["active", "cancelled"] as const).map((t) => (
                <Link key={t} href={`/admin/memberships?tab=${t}`} className={cn("rounded-full px-3.5 py-1.5 text-[12px] font-medium", tab === t ? "bg-ink text-white" : "text-mute")}>{t === "active" ? "Active" : "Cancelled"}</Link>
              ))}
            </div>
          }
        />
        <CardBody className="pt-3">
          {list.length ? (
            <div className="-mx-5 overflow-x-auto sm:-mx-6">
              <table className="w-full text-left text-sm">
                <thead className="text-[12px] text-mute">
                  <tr className="border-b border-line">
                    <th className="px-5 py-2 font-medium sm:px-6">Member</th><th className="hidden py-2 font-medium sm:table-cell">Plan</th><th className="hidden py-2 font-medium sm:table-cell">Price</th><th className="hidden py-2 font-medium md:table-cell">Payment</th><th className="hidden py-2 font-medium md:table-cell">{tab === "active" ? "Renews" : "Ended"}</th><th className="px-5 py-2 font-medium sm:px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {list.map((s) => {
                    const m = s.profiles as { full_name: string; email: string } | null;
                    const st = membershipStatus(s);
                    return (
                      <tr key={s.id}>
                        <td className="px-5 py-3 sm:px-6"><Link href={`/admin/members/${s.user_id}`} className="font-medium hover:underline">{m?.full_name || m?.email}</Link><p className="text-[12px] text-mute sm:hidden">{planName.get(s.plan_id)} · {formatMoney(s.price_pence ?? 0)}</p></td>
                        <td className="hidden py-3 sm:table-cell">{planName.get(s.plan_id)}</td>
                        <td className="tabular hidden py-3 sm:table-cell">{formatMoney(s.price_pence ?? 0)}</td>
                        <td className="hidden py-3 text-mute md:table-cell">{s.provider === "stripe" ? "Card" : "Direct"}</td>
                        <td className="hidden py-3 text-mute md:table-cell">{tab === "active" ? (s.current_period_end ? formatDate(s.current_period_end) : "—") : formatDate(s.canceled_at ?? s.current_period_end ?? s.updated_at)}</td>
                        <td className="px-5 py-3 text-right sm:px-6 sm:text-left"><Badge tone={st.tone}>{st.label}</Badge></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : <p className="py-6 text-center text-sm text-mute">No {tab} subscriptions.</p>}
        </CardBody>
      </Card>
    </div>
  );
}
