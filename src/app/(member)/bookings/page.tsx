import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, History, Hourglass } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { getMyBookings, getMyWaitlist } from "@/lib/data/member";
import { formatDayLong, formatTime, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CancelBookingButton, LeaveWaitlistButton } from "./booking-buttons";

export const metadata: Metadata = { title: "My bookings" };

const statusBadge = (status: string, sessionStatus: string, cancelledBy: string | null) => {
  if (sessionStatus === "cancelled" || cancelledBy === "system") return <Badge tone="bad">Class cancelled</Badge>;
  switch (status) {
    case "attended": return <Badge tone="ok">Attended</Badge>;
    case "no_show": return <Badge tone="warn">Missed</Badge>;
    case "cancelled": return <Badge tone="neutral">{cancelledBy === "admin" ? "Removed by KORE" : "Cancelled"}</Badge>;
    default: return <Badge tone="outline">Booked</Badge>;
  }
};

export default async function BookingsPage() {
  const profile = await requireProfile("/bookings");
  const [upcoming, past, waitlist] = await Promise.all([
    getMyBookings(profile.id, "upcoming"),
    getMyBookings(profile.id, "past", 40),
    getMyWaitlist(profile.id),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="My bookings" title="Your training" description="Upcoming classes, waiting lists and your history." action={<ButtonLink href="/classes" size="sm"><CalendarPlus className="size-4" /> Book a class</ButtonLink>} />

      <section className="space-y-3">
        <h2 className="text-[17px] font-semibold tracking-tight">Upcoming <span className="text-mute">· {upcoming.length}</span></h2>
        {upcoming.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {upcoming.map((b) => (
              <article key={b.id} className="relative flex items-center gap-4 overflow-hidden rounded-2xl bg-white p-4 ring-1 ring-line shadow-soft sm:p-5">
                <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ink" />
                <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-ink text-white">
                  <span className="tabular font-display text-[15px] font-semibold">{formatTime(b.session.startsAt)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{b.session.name}</p>
                  <p className="text-[13px] text-mute">{formatDayLong(b.session.startsAt)}</p>
                </div>
                <CancelBookingButton bookingId={b.id} />
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon={CalendarPlus} title="No upcoming classes" description="Your booked classes will appear here." action={<ButtonLink href="/classes" size="sm">Browse the timetable</ButtonLink>} />
        )}
      </section>

      {waitlist.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-[17px] font-semibold tracking-tight"><Hourglass className="size-4" /> Waiting lists</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {waitlist.map((w) => (
              <article key={w.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-line sm:p-5">
                <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-bone">
                  <span className="tabular font-display text-[15px] font-semibold">{formatTime(w.session.startsAt)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{w.session.name}</p>
                  <p className="text-[13px] text-mute">{formatDayLong(w.session.startsAt)} · <span className="font-medium text-warn">#{w.position} in line</span></p>
                </div>
                <LeaveWaitlistButton sessionId={w.session.id} />
              </article>
            ))}
          </div>
          <p className="text-[13px] text-mute">If a space opens we&apos;ll book you in automatically and email you. Close to class time, everyone waiting is emailed instead.</p>
        </section>
      )}

      <Card>
        <CardHeader title={<span className="flex items-center gap-2"><History className="size-4" /> Booking history</span>} description="Your past classes." />
        <CardBody className="pt-3">
          {past.length ? (
            <ul className="divide-y divide-line">
              {past.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{b.session.name}</p>
                    <p className="text-[13px] text-mute">{formatDate(b.session.startsAt)} · {formatTime(b.session.startsAt)}</p>
                  </div>
                  {statusBadge(b.status, b.session.status, b.cancelledBy)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-mute">No past classes yet. Your history builds up here. <Link href="/classes" className="text-ink underline underline-offset-4">Book one</Link></p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
