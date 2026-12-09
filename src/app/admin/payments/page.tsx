import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatMoney } from "@/lib/format";
import { isStripeConfigured } from "@/lib/env";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Notice } from "@/components/ui/notice";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage({ searchParams }: PageProps<"/admin/payments">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" && ["paid", "failed"].includes(sp.status) ? sp.status : "all";
  const supabase = await createClient();
  const since = new Date(Date.now() - 30 * 86400e3).toISOString();
  let q = supabase.from("payments").select("*, profiles(id, full_name, email)").order("created_at", { ascending: false }).limit(200);
  if (status !== "all") q = q.eq("status", status as "paid" | "failed");
  const [{ data: payments }, { data: recent }, { data: attention }, { data: stats }] = await Promise.all([
    q,
    supabase.from("payments").select("amount_pence, status").gte("created_at", since),
    supabase.from("subscriptions").select("id, status, user_id, current_period_end, profiles(full_name, email), membership_plans(name)").in("status", ["past_due", "unpaid", "incomplete"]),
    supabase.rpc("admin_overview_stats"),
  ]);
  const collected = (recent ?? []).filter((p) => p.status === "paid").reduce((s, p) => s + p.amount_pence, 0);
  const failed = (recent ?? []).filter((p) => p.status === "failed").length;
  const mrr = (stats as { mrr_pence?: number } | null)?.mrr_pence ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Payments" title="Payments" description="Membership income and anything that needs attention."
        action={isStripeConfigured() ? <a href="https://dashboard.stripe.com/" target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-medium ring-1 ring-line hover:bg-paper"><ExternalLink className="size-3.5" /> Stripe dashboard</a> : null} />
      {!isStripeConfigured() && <Notice tone="warn" title="Stripe isn't connected">Add your Stripe keys in the hosting settings to take card payments. Members added manually still work.</Notice>}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard dark label="Monthly recurring" value={formatMoney(mrr, "gbp", { compact: true })} />
        <StatCard label="Collected · 30 days" value={formatMoney(collected, "gbp", { compact: true })} />
        <StatCard label="Failed · 30 days" value={failed} />
        <StatCard label="Need attention" value={attention?.length ?? 0} hint="Past due / unpaid" />
      </div>

      {attention && attention.length > 0 && (
        <Card className="ring-bad/20">
          <CardHeader title="Members with payment problems" description="Booking is paused for these members. Stripe retries automatically; members can update their card from the app." />
          <CardBody className="pt-3">
            <ul className="divide-y divide-line">
              {attention.map((s) => {
                const m = s.profiles as { full_name: string; email: string } | null;
                return (
                  <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <Link href={`/admin/members/${s.user_id}`} className="min-w-0 hover:underline">
                      <p className="truncate font-medium">{m?.full_name || m?.email}</p>
                      <p className="text-[12px] text-mute">{(s.membership_plans as { name: string } | null)?.name}</p>
                    </Link>
                    <Badge tone="bad">{s.status === "incomplete" ? "Awaiting payment" : "Payment failed"}</Badge>
                  </li>
                );
              })}
            </ul>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader title="All payments" action={
          <div className="inline-flex rounded-full bg-paper p-1 ring-1 ring-line">
            {(["all", "paid", "failed"] as const).map((s) => (
              <Link key={s} href={`/admin/payments?status=${s}`} className={cn("rounded-full px-3.5 py-1.5 text-[12px] font-medium capitalize", status === s ? "bg-ink text-white" : "text-mute")}>{s}</Link>
            ))}
          </div>
        } />
        <CardBody className="pt-3">
          {payments?.length ? (
            <div className="-mx-5 overflow-x-auto sm:-mx-6">
              <table className="w-full text-left text-sm">
                <thead className="text-[12px] text-mute"><tr className="border-b border-line"><th className="hidden px-5 py-2 font-medium sm:table-cell sm:px-6">Date</th><th className="px-5 py-2 font-medium sm:px-0">Member</th><th className="hidden py-2 font-medium md:table-cell">Description</th><th className="py-2 text-right font-medium">Amount</th><th className="px-5 py-2 text-right font-medium sm:px-6">Status</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {payments.map((p) => {
                    const m = p.profiles as { id: string; full_name: string; email: string } | null;
                    return (
                      <tr key={p.id}>
                        <td className="hidden whitespace-nowrap px-5 py-3 text-mute sm:table-cell sm:px-6">{formatDateTime(p.paid_at ?? p.created_at)}</td>
                        <td className="px-5 py-3 sm:px-0">{m ? <Link href={`/admin/members/${m.id}`} className="font-medium hover:underline">{m.full_name || m.email}</Link> : <span className="text-mute">Deleted member</span>}<p className="text-[12px] text-mute sm:hidden">{formatDateTime(p.paid_at ?? p.created_at)}</p></td>
                        <td className="hidden py-3 text-mute md:table-cell">{p.billing_reason === "subscription_cycle" ? "Renewal" : p.billing_reason === "subscription_create" ? "First payment" : p.description ?? "Membership"}</td>
                        <td className="tabular py-3 text-right font-semibold">{formatMoney(p.amount_pence, p.currency)}</td>
                        <td className="px-5 py-3 text-right sm:px-6"><Badge tone={p.status === "paid" ? "ok" : p.status === "failed" ? "bad" : "neutral"}>{p.status}</Badge></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="No payments yet" description="Card payments appear here automatically once members subscribe." className="border-0 bg-transparent" />}
        </CardBody>
      </Card>
    </div>
  );
}
