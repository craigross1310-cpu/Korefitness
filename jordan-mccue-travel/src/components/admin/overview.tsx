"use client";

import { ArrowRight, Car, MessageSquare, Palmtree } from "lucide-react";
import Link from "next/link";
import { formatDate, timeAgo, today } from "@/lib/dates";
import { enquiryStatuses, journeyTypes, labelFor } from "@/lib/options";
import { destinationText, plural } from "../booking/summary";
import { useAdmin } from "./data";
import { countBy, Empty, PageTitle, Panel, StatusBadge } from "./parts";

export function Overview() {
  const { data: { enquiries, bookings, messages } } = useAdmin();
  const now = today();
  const pipeline = countBy(enquiries);
  const most = Math.max(1, ...Object.values(pipeline));
  const requests = bookings.filter((b) => b.status === "requested");
  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const upcoming = confirmed
    .flatMap((b) => [{ b, date: b.date, time: b.time, back: false }, ...(b.returnDate ? [{ b, date: b.returnDate, time: b.returnTime, back: true }] : [])])
    .filter((x) => x.date >= now)
    .sort((x, y) => `${x.date}${x.time}`.localeCompare(`${y.date}${y.time}`));

  const tiles = [
    { label: "Holiday enquiries", value: enquiries.length, note: "in total", href: "/admin/enquiries" },
    { label: "New enquiries", value: pipeline.new ?? 0, note: "waiting for a first reply", href: "/admin/enquiries?status=new" },
    { label: "Transfer requests", value: requests.length, note: "waiting for approval", href: "/admin/transfers?status=requested" },
    { label: "Confirmed bookings", value: confirmed.length, note: "approved, not yet completed", href: "/admin/transfers?status=confirmed" },
    { label: "Upcoming journeys", value: upcoming.length, note: upcoming[0] ? `next on ${formatDate(upcoming[0].date)}` : "nothing booked in", href: "/admin/calendar" },
  ];
  const activity = [
    ...enquiries.map((e) => ({ at: e.createdAt, href: `/admin/enquiries/${e.id}`, icon: Palmtree, who: e.fullName, what: `asked about ${destinationText(e) === "Open to suggestions" ? "a holiday, open to ideas" : destinationText(e)}` })),
    ...bookings.map((b) => ({ at: b.createdAt, href: `/admin/transfers/${b.id}`, icon: Car, who: b.fullName, what: `requested ${b.journeyType === "airport_dropoff" || b.journeyType === "airport_pickup" || b.journeyType === "other" ? "an" : "a"} ${labelFor(journeyTypes, b.journeyType).toLowerCase()}`.replace("requested a private", "requested private") })),
    ...messages.map((m) => ({ at: m.createdAt, href: "/admin/messages", icon: MessageSquare, who: m.fullName, what: "sent a message" })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);

  return (
    <>
      <PageTitle title="Overview" text={formatDate(now)} />
      <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line max-lg:grid-cols-2 lg:grid-cols-5">
        {tiles.map((t) => (
          <li key={t.label} className="bg-white max-lg:last:col-span-2">
            <Link href={t.href} className="block h-full p-5 transition-colors hover:bg-gold-soft/30">
              <span className="block text-[0.9375rem] font-medium text-navy-900">{t.label}</span>
              <span className="mt-2 block text-4xl font-semibold leading-none text-navy-900">{t.value}</span>
              <span className="mt-2 block text-[0.875rem] leading-snug text-muted">{t.note}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <div className="grid content-start gap-6">
          <Panel title="Waiting for your approval">
            {requests.length ? (
              <ul>
                {requests.map((b) => (
                  <li key={b.id} className="border-b border-line last:border-0">
                    <Link href={`/admin/transfers/${b.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-paper">
                      <span className="min-w-0 grow">
                        <span className="block font-semibold text-navy-900">{b.fullName}</span>
                        <span className="block truncate text-[0.9375rem] text-muted">{b.pickup} to {b.destination}</span>
                      </span>
                      <span className="shrink-0 text-right text-[0.9375rem]"><span className="block font-medium text-navy-900">{formatDate(b.date)}</span><span className="tabular-nums text-muted">{b.time}, {plural(b.passengers, "passenger")}</span></span>
                      <ArrowRight aria-hidden className="size-4 shrink-0 text-muted max-sm:hidden" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <Empty>No requests waiting.</Empty>}
          </Panel>
          <Panel title="Next journeys" action={<Link href="/admin/calendar" className="font-medium text-navy-900 underline-offset-4 hover:underline">Open calendar</Link>}>
            {upcoming.length ? (
              <ul>
                {upcoming.slice(0, 5).map(({ b, date, time, back }) => (
                  <li key={`${b.id}${back}`} className="border-b border-line last:border-0">
                    <Link href={`/admin/transfers/${b.id}`} className="grid grid-cols-[5.25rem_1fr_auto] items-center gap-4 px-5 py-3.5 hover:bg-paper">
                      <span className="text-center leading-tight text-navy-900"><span className="block text-lg font-semibold tabular-nums">{time}</span><span className="block text-[0.8125rem] text-muted">{formatDate(date).replace(/ \d{4}$/, "")}</span></span>
                      <span className="min-w-0"><span className="block font-medium text-navy-900">{b.fullName}</span><span className="block truncate text-[0.9375rem] text-muted">{back ? `${b.destination} to ${b.pickup}` : `${b.pickup} to ${b.destination}`}</span></span>
                      <span className="max-sm:hidden"><StatusBadge status={b.status} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <Empty>No confirmed journeys coming up.</Empty>}
          </Panel>
        </div>
        <div className="grid content-start gap-6">
          <Panel title="Holiday enquiries by status">
            <ul className="grid gap-1 p-3">
              {enquiryStatuses.map((s) => {
                const n = pipeline[s.value] ?? 0;
                return (
                  <li key={s.value}>
                    <Link href={`/admin/enquiries?status=${s.value}`} className="grid min-h-10 grid-cols-[7.5rem_1fr_1.5rem] items-center gap-3 rounded-md px-2 text-[0.9375rem] hover:bg-paper">
                      <span className="text-navy-900">{s.label}</span>
                      <span className="flex h-3.5 border-l border-[#b9b5ab]"><span className="rounded-r-sm bg-navy-700" style={{ width: `${(n / most) * 100}%` }} /></span>
                      <span className="text-right font-semibold tabular-nums text-navy-900">{n}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Panel>
          <Panel title="Recent activity">
            <ul className="py-2">
              {activity.map(({ at, href, icon: Icon, who, what }) => (
                <li key={`${href}${at}`}>
                  <Link href={href} className="flex gap-3.5 px-5 py-2.5 hover:bg-paper">
                    <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-gold-deep" strokeWidth={1.75} />
                    <span className="leading-snug"><span className="font-semibold text-navy-900">{who}</span> {what}<span className="block text-[0.875rem] text-muted">{timeAgo(at)}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
