"use client";

import { Car, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { backend } from "@/lib/backend";
import { formatDate, formatTimestamp } from "@/lib/dates";
import { budgetOptions, enquiryStatuses, labelFor } from "@/lib/options";
import { destinationText, holidaySections, travellerText } from "../booking/summary";
import { smallButton } from "../ui";
import { useAdmin } from "./data";
import { countBy, Details, Empty, Filters, NotFoundRecord, Notes, PageTitle, Panel, SampleTag, StatusBadge } from "./parts";

export function EnquiryList({ initialStatus }: { initialStatus: string }) {
  const { data: { enquiries } } = useAdmin();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const named = enquiries.filter((e) => e.fullName.toLowerCase().includes(query.trim().toLowerCase()));
  const shown = named.filter((e) => !status || e.status === status);
  return (
    <>
      <PageTitle title="Holiday enquiries" text="Every answer from the website questionnaire, newest first." />
      <Filters query={query} onQuery={setQuery} status={status} onStatus={setStatus} options={enquiryStatuses} counts={countBy(named)} />
      <Panel>
        {shown.length ? (
          <table className="block w-full text-left lg:table">
            <thead className="hidden border-b border-line text-[0.875rem] text-muted lg:table-header-group">
              <tr>{["Customer", "Destination", "Travel dates", "Budget", "Received", "Status"].map((h) => <th key={h} scope="col" className="px-5 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="block lg:table-row-group">
              {shown.map((e) => (
                <tr key={e.id} className="relative grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 border-b border-line px-5 py-4 last:border-0 hover:bg-paper lg:table-row lg:p-0">
                  <td className="lg:px-5 lg:py-4">
                    <Link href={`/admin/enquiries/${e.id}`} className="font-semibold text-navy-900 after:absolute after:inset-0">{e.fullName}</Link> {e.isSample && <SampleTag />}
                    <span className="block text-[0.9375rem] text-muted">{travellerText(e)}</span>
                  </td>
                  <td className="max-lg:order-3 max-lg:col-span-2 lg:max-w-56 lg:px-5">{destinationText(e)}</td>
                  <td className="text-[0.9375rem] max-lg:order-4 max-lg:col-span-2 lg:px-5"><span className="lg:block">{formatDate(e.departDate)}</span><span className="text-muted max-lg:before:content-['_to_']">{formatDate(e.returnDate)}</span></td>
                  <td className="whitespace-nowrap text-[0.9375rem] max-lg:order-5 lg:px-5">{labelFor(budgetOptions, e.budget)}</td>
                  <td className="whitespace-nowrap text-[0.9375rem] text-muted max-lg:order-6 max-lg:text-right lg:px-5">{formatTimestamp(e.createdAt)}</td>
                  <td className="max-lg:order-2 lg:px-5"><StatusBadge status={e.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>{query || status ? "No enquiries match. Try a different name or status." : "No enquiries yet."}</Empty>}
      </Panel>
    </>
  );
}

/** Whatever else this customer has with the business, across both services. */
export function AlsoFrom({ customerId, exclude }: { customerId: string; exclude: string }) {
  const { data } = useAdmin();
  const items = [
    ...data.enquiries.filter((e) => e.customerId === customerId && e.id !== exclude).map((e) => ({ id: e.id, href: `/admin/enquiries/${e.id}`, title: `Holiday: ${destinationText(e)}`, status: e.status })),
    ...data.bookings.filter((b) => b.customerId === customerId && b.id !== exclude).map((b) => ({ id: b.id, href: `/admin/transfers/${b.id}`, title: `Transfer: ${formatDate(b.date)}`, status: b.status })),
  ];
  if (!items.length) return null;
  return (
    <Panel title="Also from this customer">
      <ul>{items.map((i) => <li key={i.id} className="border-b border-line last:border-0"><Link href={i.href} className="flex items-center justify-between gap-3 px-5 py-3.5 font-medium text-navy-900 hover:bg-paper">{i.title}<StatusBadge status={i.status} /></Link></li>)}</ul>
    </Panel>
  );
}

export function ContactButtons({ phone, email, subject }: { phone: string; email: string; subject: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={smallButton()}><Phone aria-hidden className="size-4" /> Call</a>
      <a href={`mailto:${email}?subject=${encodeURIComponent(subject)}`} className={smallButton()}><Mail aria-hidden className="size-4" /> Email</a>
    </div>
  );
}

export function EnquiryDetail({ id }: { id: string }) {
  const { data, run, busy } = useAdmin();
  const e = data.enquiries.find((x) => x.id === id);
  if (!e) return <NotFoundRecord what="enquiry" href="/admin/enquiries" />;
  return (
    <>
      <PageTitle back={{ href: "/admin/enquiries", label: "Holiday enquiries" }} title={e.fullName}
        text={<span className="flex flex-wrap items-center gap-2">{e.reference}, received {formatTimestamp(e.createdAt)} {e.isSample && <SampleTag />}</span>}>
        <ContactButtons phone={e.phone} email={e.email} subject={`Your holiday enquiry ${e.reference}`} />
      </PageTitle>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="grid gap-6">
          {e.wantsTransfer && (
            <p className="flex items-start gap-3 rounded-md bg-gold-soft/70 px-5 py-3.5 text-navy-900"><Car aria-hidden className="mt-0.5 size-5 shrink-0" strokeWidth={1.75} /> <span><strong className="font-semibold">Wants an airport transfer too.</strong> Include it in the quote.</span></p>
          )}
          <Details sections={holidaySections(e)} />
        </div>
        <div className="grid gap-6">
          <Panel title="Status" action={<StatusBadge status={e.status} />}>
            <div className="p-5">
              <label htmlFor="status" className="sr-only">Change status</label>
              <select id="status" className="field" value={e.status} disabled={busy} onChange={(x) => {
                const next = enquiryStatuses.find((s) => s.value === x.target.value)!;
                void run(backend.setEnquiryStatus(e.id, next.value), `Marked as ${next.label.toLowerCase()}`);
              }}>
                {enquiryStatuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <p className="mt-2.5 text-[0.9375rem] text-muted">For your records. The customer isn’t told.</p>
            </div>
          </Panel>
          <AlsoFrom customerId={e.customerId} exclude={e.id} />
          <Notes key={e.id} kind="enquiry" id={e.id} notes={e.notes} />
        </div>
      </div>
    </>
  );
}
