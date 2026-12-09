import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { describeAccess, formatDate, formatDateTime, formatMoney, formatTime } from "@/lib/format";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Notice } from "@/components/ui/notice";
import { membershipStatus } from "@/components/member/membership-status";
import { MemberDetailsForm, MemberStatusButton, MembershipControls, RemoveBookingButton, ResendInviteButton } from "./member-controls";

import { getFeatures } from "@/lib/tier";
import { goalPercent } from "@/lib/data/progress";
import { CheckInCard, CHECK_IN_SELECT, type AdminCheckIn } from "@/components/admin/check-in-card";
import { RiskBadge } from "@/components/admin/risk";

export const metadata: Metadata = { title: "Member" };

export default async function MemberPage({ params, searchParams }: PageProps<"/admin/members/[id]">) {
  const admin = await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const nowIso = new Date().toISOString();
  const [{ data: p }, { data: subs }, { data: bookings }, { data: payments }, { data: plans }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", id).maybeSingle(),
    supabase.from("subscriptions").select("*, membership_plans(*)").eq("user_id", id).order("created_at", { ascending: false }),
    supabase.from("bookings").select("id, status, source, cancelled_by, session:class_sessions!inner(id, starts_at, title, status, classes(name))").eq("user_id", id).order("booked_at", { ascending: false }).limit(60),
    supabase.from("payments").select("*").eq("user_id", id).order("created_at", { ascending: false }).limit(24),
    supabase.from("membership_plans").select("id, name, price_pence, currency, is_active").order("sort_order"),
  ]);
  if (!p) notFound();
  const features = getFeatures();
  const [{ data: goals }, { data: checkIns }, { data: risk }] = await Promise.all([
    features.goals ? supabase.from("member_goals").select("*").eq("user_id", id).neq("status", "archived").order("status").order("created_at") : Promise.resolve({ data: null }),
    features.goals ? supabase.from("check_ins").select(CHECK_IN_SELECT).eq("user_id", id).order("week_start", { ascending: false }).limit(4) : Promise.resolve({ data: null }),
    features.insights ? supabase.rpc("admin_churn_risk") : Promise.resolve({ data: null }),
  ]);
  const myRisk = (risk ?? []).find((r) => r.user_id === id) ?? null;

  const rank = (s: { status: string }) => (["active", "trialing"].includes(s.status) ? 0 : ["past_due", "unpaid", "incomplete"].includes(s.status) ? 1 : 2);
  const current = [...(subs ?? [])].sort((a, b) => rank(a) - rank(b))[0] ?? null;
  const live = current && rank(current) < 2 ? current : null;
  const plan = current?.membership_plans as { name: string; access_all_classes: boolean; allowed_weekdays: number[]; price_pence: number } | null;

  type B = { id: string; status: string; source: string; cancelled_by: string | null; session: { id: string; starts_at: string; title: string | null; status: string; classes: { name: string } | null } };
  const all = (bookings ?? []) as unknown as B[];
  const upcoming = all.filter((b) => b.session.starts_at > nowIso && b.status === "confirmed").sort((a, b) => a.session.starts_at.localeCompare(b.session.starts_at));
  const history = all.filter((b) => b.session.starts_at <= nowIso).sort((a, b) => b.session.starts_at.localeCompare(a.session.starts_at));
  const attended = history.filter((b) => b.status === "attended").length;

  return (
    <div className="space-y-6">
      <Link href="/admin/members" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-mute hover:text-ink"><ArrowLeft className="size-4" /> Members</Link>
      {sp.created && <Notice tone="ok" title="Member created">An invite email has been sent so they can set their password.</Notice>}

      <section className="flex flex-col gap-5 rounded-3xl bg-white p-6 ring-1 ring-line shadow-soft sm:flex-row sm:items-center sm:p-7">
        <Avatar name={p.full_name || p.email} className="size-16 text-lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-semibold uppercase">{p.full_name || "Unnamed member"}</h1>
            {p.role === "admin" && <Badge tone="dark">Owner</Badge>}
            {p.status === "suspended" && <Badge tone="bad">Suspended</Badge>}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-mute">
            <a href={`mailto:${p.email}`} className="flex items-center gap-1.5 hover:text-ink"><Mail className="size-3.5" /> {p.email}</a>
            {p.phone && <a href={`tel:${p.phone}`} className="flex items-center gap-1.5 hover:text-ink"><Phone className="size-3.5" /> {p.phone}</a>}
            <span>Registered {formatDate(p.created_at)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ResendInviteButton email={p.email} />
          {p.id !== admin.id && <MemberStatusButton userId={p.id} status={p.status} />}
        </div>
      </section>

      {myRisk && myRisk.level !== "low" && (
        <section className={`flex flex-col gap-3 rounded-3xl p-5 ring-1 sm:flex-row sm:items-center sm:p-6 ${myRisk.level === "high" ? "bg-bad-soft ring-bad/15" : "bg-warn-soft ring-warn/15"}`}>
          <div className="flex-1">
            <div className="flex items-center gap-2"><RiskBadge level={myRisk.level} score={myRisk.score} /><span className="text-sm font-semibold">Might be about to leave</span></div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-graphite">
              {myRisk.reasons.map((r) => <li key={r}>· {r}</li>)}
            </ul>
          </div>
          <p className="text-[13px] text-graphite sm:max-w-56">A personal message or a free PT slot often turns it around.</p>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader title={`Upcoming bookings · ${upcoming.length}`} />
            <CardBody className="pt-3">
              {upcoming.length ? (
                <ul className="divide-y divide-line">
                  {upcoming.map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <Link href={`/admin/bookings/${b.session.id}`} className="min-w-0 hover:underline">
                        <p className="font-medium">{formatDate(b.session.starts_at)} · {formatTime(b.session.starts_at)}</p>
                        <p className="text-[12px] text-mute">{b.session.title ?? b.session.classes?.name}</p>
                      </Link>
                      <RemoveBookingButton bookingId={b.id} />
                    </li>
                  ))}
                </ul>
              ) : <p className="py-4 text-sm text-mute">No upcoming bookings.</p>}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Booking history" description={`${attended} attended · ${history.filter((b) => b.status === "no_show").length} no-shows`} />
            <CardBody className="pt-3">
              {history.length ? (
                <ul className="max-h-96 divide-y divide-line overflow-y-auto">
                  {history.map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <span>{formatDate(b.session.starts_at)} · {formatTime(b.session.starts_at)}</span>
                      <Badge tone={b.status === "attended" ? "ok" : b.status === "no_show" ? "warn" : b.status === "cancelled" ? "neutral" : "outline"}>
                        {b.status === "attended" ? "Attended" : b.status === "no_show" ? "No-show" : b.status === "cancelled" ? (b.cancelled_by === "system" ? "Class cancelled" : "Cancelled") : "Booked"}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : <p className="py-4 text-sm text-mute">No past classes.</p>}
            </CardBody>
          </Card>

          {features.goals && (
            <Card>
              <CardHeader title="Goals & check-ins" description={`${(goals ?? []).filter((g) => g.status === "active").length} active goals · ${(checkIns ?? []).length ? `last check-in week of ${formatDate((checkIns as unknown as AdminCheckIn[])[0].week_start)}` : "no check-ins yet"}`} />
              <CardBody className="space-y-5 pt-3">
                {(goals ?? []).length ? (
                  <ul className="space-y-3">
                    {(goals ?? []).map((g) => {
                      const pct = goalPercent(g);
                      return (
                        <li key={g.id}>
                          <div className="flex justify-between gap-3 text-[14px]">
                            <span className="truncate font-medium">{g.title}{g.status === "achieved" && <Badge tone="ok" className="ml-2">Achieved</Badge>}</span>
                            {g.target_value !== null && <span className="tabular shrink-0 text-mute">{g.current_value ?? g.start_value} → {g.target_value}{g.unit ? ` ${g.unit}` : ""}</span>}
                          </div>
                          {pct !== null && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bone"><div className="h-full rounded-full bg-ink" style={{ width: `${pct}%` }} /></div>}
                        </li>
                      );
                    })}
                  </ul>
                ) : <p className="text-sm text-mute">No goals set.</p>}
                {((checkIns ?? []) as unknown as AdminCheckIn[]).map((c) => <CheckInCard key={c.id} c={c} showMember={false} />)}
              </CardBody>
            </Card>
          )}

          <Card>
            <CardHeader title="Details" description="Contact info and private notes (never shown to the member)." />
            <CardBody><MemberDetailsForm profile={p} /></CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Membership" />
            <CardBody className="space-y-5">
              {current && plan ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-display text-xl font-semibold uppercase">{plan.name}</p>
                    <Badge tone={membershipStatus(current).tone}>{membershipStatus(current).label}</Badge>
                  </div>
                  <dl className="space-y-1.5 text-[13px]">
                    <div className="flex justify-between"><dt className="text-mute">Access</dt><dd className="font-medium">{describeAccess(plan)}</dd></div>
                    <div className="flex justify-between"><dt className="text-mute">Price</dt><dd className="tabular font-medium">{formatMoney(current.price_pence ?? plan.price_pence)}/mo</dd></div>
                    <div className="flex justify-between"><dt className="text-mute">Payment</dt><dd className="font-medium">{current.provider === "stripe" ? "Card (Stripe)" : "Paid directly"}</dd></div>
                    <div className="flex justify-between"><dt className="text-mute">Started</dt><dd className="font-medium">{formatDate(current.started_at)}</dd></div>
                    {current.current_period_end && <div className="flex justify-between"><dt className="text-mute">{current.cancel_at_period_end ? "Ends" : "Renews"}</dt><dd className="font-medium">{formatDate(current.current_period_end)}</dd></div>}
                  </dl>
                </div>
              ) : (
                <p className="text-sm text-mute">No membership.</p>
              )}
              <MembershipControls
                userId={p.id}
                currentPlanId={live?.plan_id ?? null}
                isStripe={live?.provider === "stripe"}
                hasLive={Boolean(live)}
                cancelScheduled={Boolean(live?.cancel_at_period_end)}
                plans={(plans ?? []).map((pl) => ({ id: pl.id, label: `${pl.name} — ${formatMoney(pl.price_pence, pl.currency, { compact: true })}` }))}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Payments" />
            <CardBody className="pt-3">
              {payments?.length ? (
                <ul className="divide-y divide-line">
                  {payments.map((pay) => (
                    <li key={pay.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div>
                        <p className="tabular font-medium">{formatMoney(pay.amount_pence, pay.currency)}</p>
                        <p className="text-[12px] text-mute">{formatDateTime(pay.paid_at ?? pay.created_at)}</p>
                      </div>
                      <Badge tone={pay.status === "paid" ? "ok" : pay.status === "failed" ? "bad" : "neutral"}>{pay.status}</Badge>
                    </li>
                  ))}
                </ul>
              ) : <p className="py-4 text-sm text-mute">No payments recorded.</p>}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
