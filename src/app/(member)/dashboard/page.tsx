import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarCheck2, CalendarDays, Sparkles } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { getMembership, getMyBookings, getMyNotifications, getMyWaitlist, getTimetable, membershipAccess } from "@/lib/data/member";
import { getGymSettings } from "@/lib/data/public";
import { addDaysKey, describeAccess, firstName, formatDate, formatDayLong, formatMoney, formatTime, londonDateKey } from "@/lib/format";
import { renderNotification, type NotificationPayload } from "@/lib/notifications/templates";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { EmptyState } from "@/components/ui/empty-state";
import { ClassCard } from "@/components/member/class-card";
import { ContactLinks } from "@/components/member/contact-card";
import { KoreLogo } from "@/components/brand/logo";
import { MembershipStatusBadge } from "@/components/member/membership-status";
import { getFeatures } from "@/lib/tier";
import { getProgress, goalPercent } from "@/lib/data/progress";

export const metadata: Metadata = { title: "Home" };

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/London" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function relativeDay(iso: string) {
  const key = londonDateKey(iso);
  const today = londonDateKey();
  if (key === today) return "Today";
  if (key === addDaysKey(today, 1)) return "Tomorrow";
  return formatDayLong(iso);
}

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const sp = await searchParams;
  const profile = await requireProfile("/dashboard");
  const [membership, settings, upcoming, waitlist, notes] = await Promise.all([
    getMembership(profile.id),
    getGymSettings(),
    getMyBookings(profile.id, "upcoming", 10),
    getMyWaitlist(profile.id),
    getMyNotifications(profile.id, 4),
  ]);
  const access = membershipAccess(profile.status, membership);
  const progress = getFeatures().goals ? await getProgress(profile.id) : null;
  const today = londonDateKey();
  const sessions = await getTimetable({
    userId: profile.id,
    fromKey: today,
    toKey: addDaysKey(today, 7),
    access,
    bookingWindowDays: settings?.booking_window_days ?? 14,
  });
  const available = sessions
    .filter((s) => s.status === "scheduled" && s.bookable && !s.myBookingId && s.included && !s.weekFull && new Date(s.startsAt) > new Date())
    .slice(0, 3);
  const next = upcoming[0];
  const thisWeekKeys = new Set(Array.from({ length: 7 }, (_, i) => addDaysKey(today, i)));
  const openThisWeek = sessions.filter((s) => thisWeekKeys.has(s.dateKey) && s.status === "scheduled" && s.bookable && s.booked < s.capacity && (access.state !== "ok" || s.included)).length;

  return (
    <div className="space-y-6 sm:space-y-8">
      {sp.welcome && <Notice tone="ok" title="Welcome to KORE">Your account is ready.</Notice>}

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-charcoal p-6 text-white shadow-lift sm:p-8 animate-fade-up">
        <KoreLogo className="pointer-events-none absolute -bottom-3 -right-6 h-24 text-white/[0.035] sm:h-32" title="" />
        <div className="relative">
          <p className="eyebrow text-white/50">{greeting()}</p>
          <h1 className="mt-2 font-display text-[30px] font-semibold uppercase leading-none sm:text-[40px]">
            {firstName(profile.full_name)}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {membership ? (
              <>
                <span className="text-[14px] text-white/75">{membership.plan.name}</span>
                <MembershipStatusBadge membership={membership} dark />
              </>
            ) : (
              <span className="text-[14px] text-white/65">No active membership yet</span>
            )}
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">Next class</p>
              {next ? (
                <Link href="/bookings" className="mt-2 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-2xl font-semibold">{formatTime(next.session.startsAt)}</p>
                    <p className="text-[14px] text-white/70">{relativeDay(next.session.startsAt)} · {next.session.name}</p>
                  </div>
                  <ArrowUpRight className="size-5 text-white/50" />
                </Link>
              ) : (
                <p className="mt-2 text-[15px] text-white/70">Nothing booked yet — your next session is a tap away.</p>
              )}
            </div>
            <ButtonLink href="/classes" variant="inverse" size="lg" className="w-full sm:w-auto">
              <CalendarDays className="size-4" /> Book a class
            </ButtonLink>
          </div>
        </div>
      </section>

      {access.state === "payment_issue" && (
        <Notice tone="bad" title="Your last payment didn't go through" action={<ButtonLink href="/membership" size="sm">Fix now</ButtonLink>}>
          Booking is paused until your payment details are updated.
        </Notice>
      )}
      {access.state === "no_membership" && (
        <Notice tone="info" title="Start training with KORE" action={<ButtonLink href="/membership" size="sm">Choose plan</ButtonLink>}>
          Pick a membership to unlock class booking.
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* Available */}
          <section className="space-y-3">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-[17px] font-semibold tracking-tight">Available classes</h2>
                <p className="text-[13px] text-mute">{openThisWeek} {openThisWeek === 1 ? "class" : "classes"} with spaces in the next 7 days</p>
              </div>
              <Link href="/classes" className="flex items-center gap-1 text-[13px] font-medium text-mute hover:text-ink">
                Full timetable <ArrowRight className="size-3.5" />
              </Link>
            </div>
            {available.length ? (
              <div className="space-y-3">
                {available.map((s) => (
                  <div key={s.id}>
                    <p className="mb-1.5 ml-1 text-[12px] font-medium text-mute">{relativeDay(s.startsAt)}</p>
                    <ClassCard session={s} access={access.state} />
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={CalendarDays}
                title={access.state === "ok" ? "You're all booked up" : "Classes unlock with a membership"}
                description={access.state === "ok" ? "No more open classes in your plan this week. Check next week's timetable." : "Choose a membership to see the classes you can book."}
                action={<ButtonLink href={access.state === "ok" ? "/classes" : "/membership"} variant="secondary" size="sm">{access.state === "ok" ? "View timetable" : "View memberships"}</ButtonLink>}
              />
            )}
          </section>

          {/* Upcoming bookings */}
          <Card>
            <CardHeader
              title="Upcoming bookings"
              description={upcoming.length ? `${upcoming.length} booked` : undefined}
              action={<Link href="/bookings" className="text-[13px] font-medium text-mute hover:text-ink">See all</Link>}
            />
            <CardBody className="pt-3">
              {upcoming.length || waitlist.length ? (
                <ul className="divide-y divide-line">
                  {upcoming.slice(0, 4).map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex items-center gap-3.5">
                        <div className="grid size-11 place-items-center rounded-xl bg-ink text-white">
                          <span className="tabular text-[13px] font-semibold">{formatTime(b.session.startsAt)}</span>
                        </div>
                        <div>
                          <p className="text-[14px] font-medium">{b.session.name}</p>
                          <p className="text-[13px] text-mute">{relativeDay(b.session.startsAt)}</p>
                        </div>
                      </div>
                      <Badge tone="dark"><CalendarCheck2 className="size-3" /> Booked</Badge>
                    </li>
                  ))}
                  {waitlist.slice(0, 2).map((w) => (
                    <li key={w.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex items-center gap-3.5">
                        <div className="grid size-11 place-items-center rounded-xl bg-bone">
                          <span className="tabular text-[13px] font-semibold">{formatTime(w.session.startsAt)}</span>
                        </div>
                        <div>
                          <p className="text-[14px] font-medium">{w.session.name}</p>
                          <p className="text-[13px] text-mute">{relativeDay(w.session.startsAt)}</p>
                        </div>
                      </div>
                      <Badge tone="warn">Waiting #{w.position}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-sm text-mute">No upcoming bookings.</p>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          {progress && (
            <Card className="overflow-hidden">
              <CardHeader title="Progress" action={<Link href="/progress" className="text-[13px] font-medium text-mute hover:text-ink">Open</Link>} />
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-paper px-4 py-3 ring-1 ring-line">
                  <span className="text-sm text-mute">Training streak</span>
                  <span className="tabular font-semibold">{progress.streakWeeks} week{progress.streakWeeks === 1 ? "" : "s"}</span>
                </div>
                {progress.goals.filter((g) => g.status === "active").slice(0, 2).map((g) => {
                  const pct = goalPercent(g);
                  return (
                    <div key={g.id}>
                      <div className="flex justify-between gap-3 text-[14px]"><span className="truncate font-medium">{g.title}</span>{pct !== null && <span className="tabular text-mute">{pct}%</span>}</div>
                      {pct !== null && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bone"><div className="h-full rounded-full bg-ink" style={{ width: `${pct}%` }} /></div>}
                    </div>
                  );
                })}
                {progress.thisWeekCheckIn ? (
                  <p className="text-[13px] text-mute">{progress.thisWeekCheckIn.coach_reply ? "Your coach has replied to this week's check-in." : "Checked in this week — your coach will reply soon."}</p>
                ) : (
                  <ButtonLink href="/progress#check-in" className="w-full">Do this week&apos;s check-in</ButtonLink>
                )}
              </CardBody>
            </Card>
          )}

          {/* Membership */}
          <Card className="overflow-hidden">
            <CardHeader title="Membership" action={<Link href="/membership" className="text-[13px] font-medium text-mute hover:text-ink">Manage</Link>} />
            <CardBody>
              {membership ? (
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <p className="font-display text-xl font-semibold uppercase">{membership.plan.name}</p>
                    <p className="tabular text-[15px] font-semibold">{formatMoney(membership.price_pence ?? membership.plan.price_pence, membership.plan.currency, { compact: true })}<span className="text-[13px] font-normal text-mute">/mo</span></p>
                  </div>
                  <dl className="space-y-2 text-[13px]">
                    <div className="flex justify-between gap-3"><dt className="text-mute">Access</dt><dd className="text-right font-medium">{describeAccess(membership.plan)}</dd></div>
                    {membership.plan.pt_sessions_per_month > 0 && (
                      <div className="flex justify-between gap-3"><dt className="text-mute">Small group PT</dt><dd className="font-medium">{membership.plan.pt_sessions_per_month} per month</dd></div>
                    )}
                    {membership.current_period_end && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-mute">{membership.cancel_at_period_end ? "Ends" : "Renews"}</dt>
                        <dd className="font-medium">{formatDate(membership.cancel_at_period_end ? membership.cancel_at ?? membership.current_period_end : membership.current_period_end)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-3"><dt className="text-mute">Status</dt><dd><MembershipStatusBadge membership={membership} /></dd></div>
                  </dl>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-mute">Every session, group training or any 3 sessions a week. Find the membership that fits your training.</p>
                  <ButtonLink href="/membership" className="w-full"><Sparkles className="size-4" /> Explore memberships</ButtonLink>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Activity */}
          {notes.length > 0 && (
            <Card>
              <CardHeader title="Recent updates" />
              <CardBody className="pt-2">
                <ul className="space-y-3">
                  {notes.map((n) => {
                    const r = renderNotification(n.type, n.payload as NotificationPayload, { firstName: "", siteUrl: "", gymName: "KORE" });
                    return (
                      <li key={n.id} className="flex gap-3 text-[13px]">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ink" />
                        <div>
                          <p className="font-medium">{r.heading}</p>
                          <p className="text-mute">{r.short}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </CardBody>
            </Card>
          )}

          {/* Contact */}
          <Card className="bg-charcoal ring-0">
            <CardHeader title={<span className="text-white">Contact KORE</span>} description={<span className="text-white/55">Questions, injuries, or just saying hi.</span>} />
            <CardBody className="pt-2">
              <ContactLinks settings={settings} dark />
              <Link href="/contact" className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-white/60 hover:text-white">About KORE <ArrowRight className="size-3.5" /></Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

