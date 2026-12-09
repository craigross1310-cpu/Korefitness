import Link from "next/link";
import { AlertTriangle, ArrowRight, CalendarPlus, UserPlus } from "lucide-react";
import { getFeatures } from "@/lib/tier";
import { RiskBadge } from "@/components/admin/risk";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDayShort, formatMoney, formatTime, londonDateKey, addDaysKey } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CapacityBar } from "@/components/ui/progress";
import { BreakdownBars, ColumnChart } from "@/components/admin/bar-chart";

type Stats = {
  total_members: number; active_memberships: number; mrr_pence: number; past_due: number; failed_payments_30d: number;
  cancelled_30d: number; bookings_upcoming: number; bookings_30d: number; attended_30d: number; no_show_30d: number; avg_fill_30d: number;
  plan_breakdown: { id: string; name: string; price_pence: number; active: number }[];
  weekly_bookings: { week_start: string; bookings: number }[];
};

export default async function AdminOverview() {
  const admin = await requireAdmin();
  const supabase = await createClient();
  await supabase.rpc("ensure_upcoming_sessions");
  const today = londonDateKey();
  const [{ data: statsRaw }, { data: upcoming }, { data: failed }] = await Promise.all([
    supabase.rpc("admin_overview_stats"),
    supabase.from("class_sessions").select("id, starts_at, capacity, booked_count, waitlist_count, status, title, classes(name)")
      .gte("starts_at", new Date().toISOString()).lte("session_date", addDaysKey(today, 2)).order("starts_at").limit(8),
    supabase.from("payments").select("id, amount_pence, currency, created_at, profiles(id, full_name, email)").eq("status", "failed").order("created_at", { ascending: false }).limit(5),
  ]);
  const s = statsRaw as unknown as Stats;
  const { goals, insights } = getFeatures();
  const [{ count: checkInsWaiting }, { data: risk }] = await Promise.all([
    goals ? supabase.from("check_ins").select("id", { count: "exact", head: true }).is("coach_reply", null) : Promise.resolve({ count: 0 }),
    insights ? supabase.rpc("admin_churn_risk") : Promise.resolve({ data: null }),
  ]);
  const atRisk = (risk ?? []).filter((r) => r.level !== "low");
  const attendanceRate = s.attended_30d + s.no_show_30d > 0 ? Math.round((s.attended_30d / (s.attended_30d + s.no_show_30d)) * 100) : null;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" }).format(new Date())}
        title={`Hello, ${admin.full_name.split(" ")[0] || "coach"}`}
        description="Here's how KORE is doing."
        action={<>
          <ButtonLink href="/admin/schedule" variant="secondary" size="sm"><CalendarPlus className="size-4" /> Edit timetable</ButtonLink>
          <ButtonLink href="/admin/members/new" size="sm"><UserPlus className="size-4" /> Add member</ButtonLink>
        </>}
      />

      {(s.past_due > 0 || s.failed_payments_30d > 0) && (
        <div className="flex items-center gap-3 rounded-2xl bg-bad-soft px-4 py-3.5 text-sm text-bad ring-1 ring-bad/15">
          <AlertTriangle className="size-[18px] shrink-0" />
          <p className="flex-1"><span className="font-semibold">{s.past_due} member{s.past_due === 1 ? "" : "s"} with payment problems.</span> Their booking is paused until payment succeeds.</p>
          <Link href="/admin/payments?status=failed" className="shrink-0 font-medium underline underline-offset-4">Review</Link>
        </div>
      )}

      {insights ? (
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard dark label="Monthly recurring revenue" value={formatMoney(s.mrr_pence, "gbp", { compact: true })} hint={`${s.active_memberships} active memberships`} />
          <StatCard label="Registered members" value={s.total_members} hint={`${s.active_memberships} active`} />
          <StatCard label="Upcoming bookings" value={s.bookings_upcoming} hint={`${s.bookings_30d} in the last 30 days`} />
          <StatCard label="Attendance" value={attendanceRate === null ? "—" : `${attendanceRate}%`} hint={`Avg class ${s.avg_fill_30d}% full`} />
          <StatCard label="At risk of leaving" value={atRisk.length} hint={`${atRisk.filter((r) => r.level === "high").length} high risk`} />
          <StatCard label="Cancellations" value={s.cancelled_30d} hint="Ended or ending · 30 days" />
          <StatCard label="Check-ins to reply" value={checkInsWaiting ?? 0} hint="Weekly member check-ins" />
          <StatCard label="Past due" value={s.past_due} hint="Booking paused" />
        </section>
      ) : (
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard dark label="Monthly recurring revenue" value={formatMoney(s.mrr_pence, "gbp", { compact: true })} hint={`${s.active_memberships} active memberships`} />
          <StatCard label="Active members" value={s.active_memberships} hint={`${s.total_members} registered`} />
          <StatCard label="Upcoming bookings" value={s.bookings_upcoming} hint="Next 14 days" />
          {goals
            ? <StatCard label="Check-ins to reply" value={checkInsWaiting ?? 0} hint="Weekly member check-ins" />
            : <StatCard label="Past due" value={s.past_due} hint="Booking paused" />}
        </section>
      )}

      {goals && !insights && (checkInsWaiting ?? 0) > 0 && (
        <Link href="/admin/check-ins" className="flex items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 text-sm ring-1 ring-line shadow-soft transition hover:ring-ink/20">
          <span><span className="font-semibold">{checkInsWaiting} check-in{checkInsWaiting === 1 ? "" : "s"} waiting for your reply.</span> <span className="text-mute">Members hear back by email.</span></span>
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      )}

      {insights && (
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader title="Bookings per week" description="Confirmed and attended places, last 8 weeks" />
          <CardBody className="pt-6">
            <ColumnChart
              data={s.weekly_bookings.map((w) => ({ label: new Date(w.week_start).toLocaleDateString("en-GB", { day: "numeric", month: "short" }), sublabel: `Week of ${formatDate(w.week_start)}`, value: w.bookings }))}
              unit={{ one: "booking", other: "bookings" }}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Membership breakdown" description="Active members per plan" action={<Link href="/admin/memberships" className="text-[13px] font-medium text-mute hover:text-ink">Manage</Link>} />
          <CardBody className="pt-6">
            <BreakdownBars rows={s.plan_breakdown.map((p) => ({ label: p.name, hint: formatMoney(p.price_pence, "gbp", { compact: true }), value: p.active }))} />
          </CardBody>
        </Card>
      </div>
      )}

      {insights && (
        <Card>
          <CardHeader
            title="Members who might leave"
            description="Flagged from attendance, bookings and payments. A quick message now often keeps them."
            action={<Link href="/admin/insights#churn" className="flex items-center gap-1 text-[13px] font-medium text-mute hover:text-ink">All insights <ArrowRight className="size-3.5" /></Link>}
          />
          <CardBody className="pt-3">
            {atRisk.length ? (
              <ul className="divide-y divide-line">
                {atRisk.slice(0, 5).map((r) => (
                  <li key={r.user_id}>
                    <Link href={`/admin/members/${r.user_id}`} className="flex items-center gap-4 py-3 transition hover:opacity-75">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium">{r.full_name || r.email}</p>
                        <p className="truncate text-[12px] text-mute">{r.reasons.slice(0, 2).join(" · ")}</p>
                      </div>
                      <RiskBadge level={r.level} score={r.score} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-mute">No one looks at risk right now.</p>
            )}
          </CardBody>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader title="Upcoming classes" description="Today and the next two days" action={<Link href="/admin/bookings" className="flex items-center gap-1 text-[13px] font-medium text-mute hover:text-ink">All bookings <ArrowRight className="size-3.5" /></Link>} />
          <CardBody className="pt-3">
            {upcoming?.length ? (
              <ul className="divide-y divide-line">
                {upcoming.map((c) => (
                  <li key={c.id}>
                    <Link href={`/admin/bookings/${c.id}`} className="flex items-center gap-4 py-3 transition hover:opacity-75">
                      <div className="w-24 shrink-0">
                        <p className="tabular font-display text-[17px] font-semibold">{formatTime(c.starts_at)}</p>
                        <p className="text-[12px] text-mute">{formatDayShort(c.starts_at)}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium">{c.title ?? (c.classes as { name: string } | null)?.name}</p>
                        <CapacityBar booked={c.booked_count} capacity={c.capacity} className="mt-2" />
                      </div>
                      <div className="w-24 shrink-0 text-right">
                        {c.status === "cancelled" ? <Badge tone="bad">Cancelled</Badge> : (
                          <>
                            <p className="tabular text-[14px] font-semibold">{c.booked_count}/{c.capacity}</p>
                            {c.waitlist_count > 0 && <p className="text-[12px] text-warn">{c.waitlist_count} waiting</p>}
                          </>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-mute">No classes in the next few days.</p>
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Recent failed payments" action={<Link href="/admin/payments" className="text-[13px] font-medium text-mute hover:text-ink">Payments</Link>} />
          <CardBody className="pt-3">
            {failed?.length ? (
              <ul className="divide-y divide-line">
                {failed.map((p) => {
                  const m = p.profiles as { id: string; full_name: string; email: string } | null;
                  return (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <div className="min-w-0">
                        {m ? <Link href={`/admin/members/${m.id}`} className="block truncate font-medium hover:underline">{m.full_name || m.email}</Link> : <span>Unknown</span>}
                        <p className="text-[12px] text-mute">{formatDate(p.created_at)}</p>
                      </div>
                      <span className="tabular font-semibold text-bad">{formatMoney(p.amount_pence, p.currency)}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-mute">No failed payments.</p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
