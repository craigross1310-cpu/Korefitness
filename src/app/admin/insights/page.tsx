import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Phone, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { requireFeature } from "@/lib/tier";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatMoney, WEEKDAYS } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ColumnChart } from "@/components/admin/bar-chart";
import { RiskBadge } from "@/components/admin/risk";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Insights" };

type Insights = {
  revenue_by_month: { month: string; revenue_pence: number; payers: number }[];
  members_by_month: { month: string; joined: number; left: number }[];
  active_members: number; mrr_pence: number; avg_revenue_per_member_pence: number; avg_tenure_days: number;
  churn_rate_90d: number; lost_90d: number; attendance_rate_8w: number | null;
  slot_fill: { weekday: number; start_time: string; fill_pct: number; sessions: number }[];
  check_ins_this_week: number; check_ins_awaiting_reply: number;
};

const monthLabel = (m: string, style: "short" | "long" = "short") =>
  new Date(m + "T12:00:00Z").toLocaleDateString("en-GB", { month: style, ...(style === "long" ? { year: "numeric" } : {}) });

export default async function InsightsPage({ searchParams }: PageProps<"/admin/insights">) {
  requireFeature("insights");
  await requireAdmin();
  const sp = await searchParams;
  const showAll = sp.risk === "all";
  const supabase = await createClient();
  const [{ data: raw }, { data: risk }] = await Promise.all([supabase.rpc("admin_insights"), supabase.rpc("admin_churn_risk")]);
  const s = raw as unknown as Insights;
  const all = risk ?? [];
  const flagged = all.filter((r) => r.level !== "low");
  const shown = showAll ? all : flagged;
  const atRiskRevenue = flagged.reduce((sum, r) => sum + (r.price_pence ?? 0), 0);
  const tenureMonths = Math.round((s.avg_tenure_days / 30.4) * 10) / 10;

  // Busiest / quietest regular slots
  const ranked = [...s.slot_fill].filter((x) => x.sessions >= 2).sort((a, b) => b.fill_pct - a.fill_pct);
  const times = [...new Set(s.slot_fill.map((x) => x.start_time))].sort();
  const days = WEEKDAYS.filter((d) => s.slot_fill.some((x) => x.weekday === d.iso));
  const cell = (iso: number, t: string) => s.slot_fill.find((x) => x.weekday === iso && x.start_time === t);
  const growth = s.members_by_month;
  const maxGrowth = Math.max(1, ...growth.flatMap((g) => [g.joined, g.left]));

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Insights" title="Business insights" description="How KORE is growing, where classes are full — and who might be about to leave." />

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard dark label="Monthly recurring revenue" value={formatMoney(s.mrr_pence, "gbp", { compact: true })} hint={`${s.active_members} paying members`} />
        <StatCard label="Churn · last 90 days" value={`${s.churn_rate_90d}%`} hint={`${s.lost_90d} member${Number(s.lost_90d) === 1 ? "" : "s"} left`} />
        <StatCard label="Average membership" value={`${tenureMonths} mo`} hint={`${formatMoney(s.avg_revenue_per_member_pence, "gbp", { compact: true })} per member / month`} />
        <StatCard label="Revenue at risk" value={formatMoney(atRiskRevenue, "gbp", { compact: true })} hint={`Monthly fees of ${flagged.length} flagged member${flagged.length === 1 ? "" : "s"}`} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Revenue" description={`Payments collected each month · ${monthLabel(s.revenue_by_month.at(-1)?.month ?? new Date().toISOString().slice(0, 10), "long").split(" ")[0]} so far`} />
          <CardBody className="pt-6">
            <ColumnChart money data={s.revenue_by_month.map((r) => ({ label: monthLabel(r.month), sublabel: `${monthLabel(r.month, "long")} · ${r.payers} paying`, value: r.revenue_pence }))} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Members joined & left" description="Last six months" />
          <CardBody className="pt-4">
            <div className="mb-3 flex gap-4 text-[12px] text-mute">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-ink" /> Joined</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-ash" /> Left</span>
            </div>
            <ul className="space-y-3">
              {growth.map((g) => (
                <li key={g.month} className="grid grid-cols-[3rem_1fr_3rem] items-center gap-3 text-[13px]">
                  <span className="text-mute">{monthLabel(g.month)}</span>
                  <div className="space-y-1" aria-label={`${monthLabel(g.month, "long")}: ${g.joined} joined, ${g.left} left`}>
                    <div className="h-2 rounded-r-[4px] bg-ink" style={{ width: `${(g.joined / maxGrowth) * 100}%`, minWidth: g.joined ? 4 : 0 }} />
                    <div className="h-2 rounded-r-[4px] bg-ash" style={{ width: `${(g.left / maxGrowth) * 100}%`, minWidth: g.left ? 4 : 0 }} />
                  </div>
                  <span className={cn("tabular text-right font-semibold", g.joined - g.left < 0 && "text-bad")}>{g.joined - g.left > 0 ? "+" : ""}{g.joined - g.left}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="How full each class is" description="Average over the last 8 weeks — darker is fuller." />
        <CardBody className="pt-4">
          {times.length ? (
            <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] border-separate border-spacing-1.5 text-center text-[13px]">
                  <thead>
                    <tr><th className="w-14" />{days.map((d) => <th key={d.iso} className="pb-1 font-medium text-mute">{d.short}</th>)}</tr>
                  </thead>
                  <tbody>
                    {times.map((t) => (
                      <tr key={t}>
                        <th className="tabular pr-2 text-right font-medium text-mute">{t}</th>
                        {days.map((d) => {
                          const c = cell(d.iso, t);
                          if (!c) return <td key={d.iso} className="rounded-xl bg-paper/60" />;
                          return (
                            <td key={d.iso} title={`${d.long} ${t}: ${c.fill_pct}% full (${c.sessions} classes)`}
                              className={cn("tabular h-12 rounded-xl font-semibold", c.fill_pct >= 55 ? "text-white" : "text-ink")}
                              style={{ background: `color-mix(in oklab, #111111 ${Math.max(6, c.fill_pct)}%, #f7f5f1)` }}>
                              {c.fill_pct}%
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-3 flex items-center gap-2 text-[11px] text-mute">
                  <span>Empty</span>
                  <span className="h-2 w-28 rounded-full" style={{ background: "linear-gradient(to right, color-mix(in oklab, #111111 6%, #f7f5f1), #111111)" }} />
                  <span>Full</span>
                </div>
              </div>
              <div className="space-y-4 text-sm">
                {ranked[0] && (
                  <div className="rounded-2xl bg-paper p-4 ring-1 ring-line">
                    <p className="eyebrow">Busiest</p>
                    <p className="mt-1.5 font-semibold">{WEEKDAYS.find((d) => d.iso === ranked[0].weekday)?.long} {ranked[0].start_time}</p>
                    <p className="text-mute">{ranked[0].fill_pct}% full on average — consider a waiting list push or an extra class.</p>
                  </div>
                )}
                {ranked.length > 1 && (
                  <div className="rounded-2xl bg-paper p-4 ring-1 ring-line">
                    <p className="eyebrow">Quietest</p>
                    <p className="mt-1.5 font-semibold">{WEEKDAYS.find((d) => d.iso === ranked[ranked.length - 1].weekday)?.long} {ranked[ranked.length - 1].start_time}</p>
                    <p className="text-mute">{ranked[ranked.length - 1].fill_pct}% full — a candidate to promote or move.</p>
                  </div>
                )}
                {s.attendance_rate_8w !== null && (
                  <div className="rounded-2xl bg-paper p-4 ring-1 ring-line">
                    <p className="eyebrow">Show-up rate</p>
                    <p className="mt-1.5 font-semibold">{s.attendance_rate_8w}%</p>
                    <p className="text-mute">of booked places attended (8 weeks).</p>
                  </div>
                )}
              </div>
            </div>
          ) : <p className="py-6 text-center text-sm text-mute">Not enough class history yet.</p>}
        </CardBody>
      </Card>

      <Card id="churn">
        <CardHeader
          title="Members who might leave"
          description="Scored from attendance trends, gaps, bookings, payments and check-ins. Highest risk first."
          action={
            <div className="inline-flex rounded-full bg-paper p-1 ring-1 ring-line">
              <Link href="/admin/insights#churn" className={cn("rounded-full px-3.5 py-1.5 text-[12px] font-medium", !showAll ? "bg-ink text-white" : "text-mute")}>Flagged · {flagged.length}</Link>
              <Link href="/admin/insights?risk=all#churn" className={cn("rounded-full px-3.5 py-1.5 text-[12px] font-medium", showAll ? "bg-ink text-white" : "text-mute")}>Everyone</Link>
            </div>
          }
        />
        <CardBody className="pt-3">
          {shown.length ? (
            <ul className="divide-y divide-line">
              {shown.map((r) => (
                <li key={r.user_id} className="grid gap-3 py-4 sm:grid-cols-[1.2fr_1.6fr_11rem] sm:items-center">
                  <div className="min-w-0">
                    <Link href={`/admin/members/${r.user_id}`} className="font-semibold hover:underline">{r.full_name || r.email}</Link>
                    <p className="text-[12px] text-mute">{r.plan_name} · member {r.tenure_days >= 60 ? `${Math.round(r.tenure_days / 30.4)} months` : `${r.tenure_days} days`}</p>
                    <div className="mt-1.5"><RiskBadge level={r.level} score={r.score} /></div>
                  </div>
                  <div className="text-[13px]">
                    {r.reasons.length ? (
                      <ul className="space-y-0.5">{r.reasons.map((x) => <li key={x}>· {x}</li>)}</ul>
                    ) : <p className="text-mute">No warning signs.</p>}
                    <p className="mt-1.5 tabular text-[12px] text-mute">
                      {r.visits_recent} {r.visits_recent === 1 ? "class" : "classes"} in the last 4 weeks · {r.visits_prior} in the 4 before{r.last_visit ? ` · last ${formatDate(r.last_visit)}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2 sm:justify-end">
                    <a href={`mailto:${r.email}?subject=${encodeURIComponent("Checking in from KORE")}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium ring-1 ring-line hover:bg-paper"><Mail className="size-3.5" /> Email</a>
                    {r.phone && <a href={`tel:${r.phone}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium ring-1 ring-line hover:bg-paper"><Phone className="size-3.5" /> Call</a>}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={ShieldCheck} title="Nobody looks at risk" description="Members are training regularly and paying on time." className="border-0 bg-transparent" />
          )}
          <p className="mt-4 border-t border-line pt-4 text-[12px] text-mute">
            How it works: points for a scheduled cancellation, a failing payment, 2+ weeks without a class, attendance halving month on month, nothing booked, a slow first two months, repeated no-shows, and stopping weekly check-ins. 60+ is high risk, 30+ medium.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
