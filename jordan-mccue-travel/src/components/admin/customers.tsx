"use client";

import { Car, MessageSquare, Palmtree, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDate, timeAgo } from "@/lib/dates";
import { destinationText } from "../booking/summary";
import { useAdmin } from "./data";
import { Empty, PageTitle, Panel, StatusBadge } from "./parts";

type Item = { id: string; at: string; href: string; icon: typeof Car; title: string; status?: string };
type Customer = { id: string; name: string; email: string; phone: string; items: Item[] };

/** One list of people across both services, matched by email address. */
export function Customers() {
  const { data } = useAdmin();
  const [query, setQuery] = useState("");
  const customers = useMemo(() => {
    const map = new Map<string, Customer>();
    const add = (r: { customerId: string; fullName: string; email: string; phone: string }, item: Item) => {
      const c = map.get(r.customerId) ?? { id: r.customerId, name: r.fullName, email: r.email, phone: r.phone, items: [] };
      c.items.push(item);
      map.set(r.customerId, c);
    };
    data.enquiries.forEach((e) => add(e, { id: e.id, at: e.createdAt, href: `/admin/enquiries/${e.id}`, icon: Palmtree, title: destinationText(e), status: e.status }));
    data.bookings.forEach((b) => add(b, { id: b.id, at: b.createdAt, href: `/admin/transfers/${b.id}`, icon: Car, title: `Transfer on ${formatDate(b.date)}`, status: b.status }));
    data.messages.forEach((m) => add(m, { id: m.id, at: m.createdAt, href: "/admin/messages", icon: MessageSquare, title: `Message: ${m.topic}` }));
    const list = [...map.values()];
    list.forEach((c) => c.items.sort((a, b) => b.at.localeCompare(a.at)));
    return list.sort((a, b) => b.items[0].at.localeCompare(a.items[0].at));
  }, [data]);
  const shown = customers.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <PageTitle title="Customers" text="Everyone who has been in touch, with their holidays and transfers together." />
      <div className="relative mb-5 max-w-sm">
        <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input type="search" aria-label="Search by customer name" placeholder="Search by customer name" className="field field-sm !min-h-11 !pl-10" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <Panel>
        {shown.length ? (
          <ul>
            {shown.map((c) => (
              <li key={c.id} className="grid gap-3 border-b border-line px-5 py-5 last:border-0 lg:grid-cols-[18rem_1fr] lg:gap-8">
                <div className="min-w-0">
                  <h2 className="font-semibold text-navy-900">{c.name}</h2>
                  <p className="break-words text-[0.9375rem] text-muted"><a className="underline-offset-4 hover:underline" href={`mailto:${c.email}`}>{c.email}</a><br /><a className="underline-offset-4 hover:underline" href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</a></p>
                  <p className="mt-1 text-[0.875rem] text-muted">Last in touch {timeAgo(c.items[0].at)}</p>
                </div>
                <ul className="grid content-start">
                  {c.items.map(({ id, href, icon: Icon, title, status }) => (
                    <li key={id}><Link href={href} className="-mx-2 flex min-h-11 items-center gap-3 rounded-md px-2 hover:bg-paper"><Icon aria-hidden className="size-5 shrink-0 text-gold-deep" strokeWidth={1.75} /><span className="min-w-0 grow truncate text-navy-900">{title}</span>{status && <StatusBadge status={status} />}</Link></li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        ) : <Empty>No customers match that name.</Empty>}
      </Panel>
    </>
  );
}
