"use client";

import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { backend } from "@/lib/backend";
import { formatDate, formatTimestamp } from "@/lib/dates";
import { bookingWindows, isWindowFree, busyWindows } from "@/lib/availability";
import { bookingIcs } from "@/lib/ics";
import { bookingStatuses, bookingTransitions, holdingStatuses, journeyTypes, labelFor, type BookingStatus } from "@/lib/options";
import type { Booking } from "@/lib/types";
import { transferSections } from "../booking/summary";
import { smallButton, type Tone } from "../ui";
import { useAdmin } from "./data";
import { AlsoFrom, ContactButtons } from "./enquiries";
import { countBy, Details, Empty, Filters, NotFoundRecord, Notes, PageTitle, Panel, SampleTag, StatusBadge } from "./parts";

const actions: Record<BookingStatus, { label: string; done: string; tone: Tone; confirm?: string }> = {
  confirmed: { label: "Approve", done: "Booking approved", tone: "navy" },
  declined: { label: "Decline", done: "Request declined and the time is free again", tone: "outline", confirm: "Decline this request? The time will become free for other customers." },
  completed: { label: "Mark as completed", done: "Marked as completed", tone: "navy" },
  cancelled: { label: "Cancel booking", done: "Booking cancelled and the time is free again", tone: "outline", confirm: "Cancel this booking? The time will become free for other customers." },
  requested: { label: "Reopen request", done: "Request reopened", tone: "outline" },
};

export function BookingActions({ booking }: { booking: Booking }) {
  const { run, busy } = useAdmin();
  return (
    <div className="flex flex-wrap gap-2">
      {bookingTransitions[booking.status].map((to) => {
        const a = actions[to];
        return (
          <button key={to} type="button" disabled={busy} className={smallButton(a.tone)}
            onClick={() => { if (!a.confirm || confirm(a.confirm)) void run(backend.setBookingStatus(booking.id, to), a.done); }}>
            {a.label}
          </button>
        );
      })}
    </div>
  );
}

export function TransferList({ initialStatus }: { initialStatus: string }) {
  const { data: { bookings } } = useAdmin();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const named = bookings.filter((b) => b.fullName.toLowerCase().includes(query.trim().toLowerCase()));
  const shown = named.filter((b) => !status || b.status === status).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  return (
    <>
      <PageTitle title="Transfer bookings" text="Requests hold their time until you approve or decline them.">
        <Link href="/admin/calendar" className={smallButton()}>Calendar view</Link>
      </PageTitle>
      <Filters query={query} onQuery={setQuery} status={status} onStatus={setStatus} options={bookingStatuses} counts={countBy(named)} />
      <Panel>
        {shown.length ? (
          <table className="block w-full text-left lg:table">
            <thead className="hidden border-b border-line text-[0.875rem] text-muted lg:table-header-group">
              <tr>{["Customer", "Pickup", "Destination", "Date", "Time", "Passengers", "Status"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium first:pl-5">{h}</th>)}</tr>
            </thead>
            <tbody className="block lg:table-row-group">
              {shown.map((b) => (
                <tr key={b.id} className="relative grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 border-b border-line px-5 py-4 last:border-0 hover:bg-paper lg:table-row lg:p-0">
                  <td className="lg:py-4 lg:pl-5 lg:pr-4">
                    <Link href={`/admin/transfers/${b.id}`} className="font-semibold text-navy-900 after:absolute after:inset-0">{b.fullName}</Link> {b.isSample && <SampleTag />}
                    <span className="block text-[0.9375rem] text-muted">{labelFor(journeyTypes, b.journeyType)}</span>
                  </td>
                  <td className="text-[0.9375rem] max-lg:order-3 max-lg:col-span-2 lg:px-4">{b.pickup}</td>
                  <td className="text-[0.9375rem] max-lg:order-3 max-lg:col-span-2 max-lg:before:text-muted max-lg:before:content-['to_'] lg:px-4">{b.destination}</td>
                  <td className="whitespace-nowrap text-[0.9375rem] font-medium text-navy-900 max-lg:order-4 lg:px-4">{formatDate(b.date)}<span className="tabular-nums lg:hidden"> at {b.time}</span></td>
                  <td className="tabular-nums max-lg:hidden lg:px-4">{b.time}</td>
                  <td className="text-[0.9375rem] tabular-nums max-lg:order-5 max-lg:text-right lg:px-4">{b.passengers}<span className="lg:hidden"> travelling</span></td>
                  <td className="max-lg:order-2 lg:px-4"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>{query || status ? "No bookings match. Try a different name or status." : "No bookings yet."}</Empty>}
      </Panel>
    </>
  );
}

function downloadIcs(b: Booking) {
  const url = URL.createObjectURL(new Blob([bookingIcs(b)], { type: "text/calendar" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `${b.reference}.ics` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function TransferDetail({ id }: { id: string }) {
  const { data } = useAdmin();
  const b = data.bookings.find((x) => x.id === id);
  if (!b) return <NotFoundRecord what="booking" href="/admin/transfers" />;
  const holds = holdingStatuses.includes(b.status);
  const others = busyWindows(data.bookings.filter((x) => x.id !== b.id), data.blocks);
  const free = bookingWindows(b).every((w) => isWindowFree(w, others));
  return (
    <>
      <PageTitle back={{ href: "/admin/transfers", label: "Transfer bookings" }} title={b.fullName}
        text={<span className="flex flex-wrap items-center gap-2">{b.reference}, received {formatTimestamp(b.createdAt)} {b.isSample && <SampleTag />}</span>}>
        <ContactButtons phone={b.phone} email={b.email} subject={`Your transfer booking ${b.reference}`} />
      </PageTitle>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
        <Details sections={transferSections(b)} />
        <div className="grid gap-6 max-xl:order-first">
          <Panel title="Booking" action={<StatusBadge status={b.status} />}>
            <div className="grid gap-4 p-5">
              <p className="text-[0.9375rem] text-muted">
                {b.status === "requested" && "This time is held. Approving moves it into your confirmed bookings."}
                {b.status === "confirmed" && "Confirmed and in your calendar."}
                {b.status === "completed" && "This journey is finished."}
                {!holds && (free ? "This time is free again. Reopening the request will hold it." : "Someone else has this time now, so the request can’t be reopened.")}
              </p>
              {(holds || free) && <BookingActions booking={b} />}
              {holds && b.status !== "completed" && (
                <button type="button" onClick={() => downloadIcs(b)} className="inline-flex min-h-10 w-fit items-center gap-2 font-semibold text-navy-900 underline decoration-gold decoration-2 underline-offset-4"><CalendarPlus aria-hidden className="size-4" /> Save to your phone calendar</button>
              )}
              <p className="border-t border-line pt-3 text-[0.9375rem] text-muted">Changing the status doesn’t message the customer. Call or email them to let them know.</p>
            </div>
          </Panel>
          <AlsoFrom customerId={b.customerId} exclude={b.id} />
          <Notes key={b.id} kind="booking" id={b.id} notes={b.notes} />
        </div>
      </div>
    </>
  );
}
