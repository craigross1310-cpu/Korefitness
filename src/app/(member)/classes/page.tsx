import type { Metadata } from "next";
import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { getMembership, getTimetable, membershipAccess, weekStartKey } from "@/lib/data/member";
import { classNameMap, getClassTypes, getGymSettings } from "@/lib/data/public";
import { addDaysKey, describeAccess, londonDateKey } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { Notice } from "@/components/ui/notice";
import { ButtonLink } from "@/components/ui/button";
import { Timetable } from "@/components/member/timetable";

export const metadata: Metadata = { title: "Classes" };

export default async function ClassesPage({ searchParams }: PageProps<"/classes">) {
  const sp = await searchParams;
  const profile = await requireProfile("/classes");
  const [membership, settings, types] = await Promise.all([getMembership(profile.id), getGymSettings(), getClassTypes()]);
  const access = membershipAccess(profile.status, membership);

  const today = londonDateKey();
  const thisWeek = weekStartKey(today);
  const weekStarts = [thisWeek, addDaysKey(thisWeek, 7)];
  const sessions = await getTimetable({
    userId: profile.id,
    fromKey: thisWeek,
    toKey: addDaysKey(thisWeek, 13),
    access,
    bookingWindowDays: settings?.booking_window_days ?? 14,
  });
  const initialDay = typeof sp.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.day) ? sp.day : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Timetable"
        title="Book a class"
        description={
          access.state === "ok" && membership
            ? `${membership.plan.name}: ${describeAccess(membership.plan, classNameMap(types))}`
            : "Coached sessions, one hour each. Capped numbers, every time."
        }
      />

      {access.state === "no_membership" && (
        <Notice tone="info" title="Choose a membership to start booking" action={<ButtonLink href="/membership" size="sm">View memberships</ButtonLink>}>
          You can browse the timetable now — booking opens as soon as your membership is active.
        </Notice>
      )}
      {access.state === "payment_issue" && (
        <Notice tone="bad" title="Booking is paused" action={<ButtonLink href="/membership" size="sm">Update payment</ButtonLink>}>
          Your last payment didn&apos;t go through. Update your card to keep booking.
        </Notice>
      )}
      {access.state === "suspended" && (
        <Notice tone="warn" title="Your account is paused">
          Please <Link href="/contact" className="underline">contact KORE</Link> to reactivate it.
        </Notice>
      )}

      <Timetable sessions={sessions} access={access.state} todayKey={today} weekStarts={weekStarts} initialDay={initialDay} />
    </div>
  );
}
