"use client";

import clsx from "clsx";
import { ArrowLeft, CheckCircle2, CircleDashed, CircleDot, Clock, FileText, Search, XCircle, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { backend } from "@/lib/backend";
import { formatTimestamp } from "@/lib/dates";
import { bookingStatuses, enquiryStatuses, labelFor } from "@/lib/options";
import type { Note } from "@/lib/types";
import type { Rows } from "../booking/summary";
import { smallButton } from "../ui";
import { useAdmin } from "./data";

const styles: Record<string, [string, LucideIcon]> = {
  new: ["bg-gold-soft text-[#5f470f]", CircleDot],
  requested: ["bg-gold-soft text-[#5f470f]", CircleDot],
  contacted: ["bg-navy-100 text-navy-800", Clock],
  quote_sent: ["bg-navy-100 text-navy-800", FileText],
  booked: ["bg-good-soft text-good", CheckCircle2],
  confirmed: ["bg-good-soft text-good", CheckCircle2],
  completed: ["bg-[#ebe9e3] text-ink", CheckCircle2],
  declined: ["bg-bad-soft text-bad", XCircle],
  cancelled: ["bg-bad-soft text-bad", XCircle],
  not_proceeding: ["bg-[#ebe9e3] text-muted", CircleDashed],
};

export function StatusBadge({ status }: { status: string }) {
  const [style, Icon] = styles[status];
  return (
    <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold", style)}>
      <Icon aria-hidden className="size-3.5" /> {labelFor([...enquiryStatuses, ...bookingStatuses], status)}
    </span>
  );
}

export const SampleTag = () => <span className="whitespace-nowrap rounded-sm border border-line px-1.5 text-[0.75rem] text-muted">Sample</span>;

export function PageTitle({ title, text, back, children }: { title: ReactNode; text?: ReactNode; back?: { href: string; label: string }; children?: ReactNode }) {
  return (
    <div className="mb-7">
      {back && <Link href={back.href} className="-mt-2 mb-2 inline-flex min-h-11 items-center gap-2 font-medium text-muted hover:text-navy-900"><ArrowLeft aria-hidden className="size-4" /> {back.label}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="title text-[2.125rem] text-navy-900">{title}</h1>{text && <div className="mt-1 text-muted">{text}</div>}</div>
        {children}
      </div>
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={clsx("rounded-lg border border-line bg-white", className)}>
      {title && <div className="flex min-h-14 items-center justify-between gap-4 border-b border-line px-5"><h2 className="font-semibold text-navy-900">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => <p className="px-5 py-10 text-center text-muted">{children}</p>;

export function Details({ sections }: { sections: { title: string; rows: Rows }[] }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
      {sections.map((s, i) => (
        <section key={s.title} className={clsx("bg-white p-5", i === sections.length - 1 && sections.length % 2 === 1 && "sm:col-span-2")}>
          <h2 className="title text-xl text-navy-900">{s.title}</h2>
          <dl className="mt-3 grid gap-2.5">
            {s.rows.filter(([, v]) => v).map(([k, v]) => (
              <div key={k}><dt className="text-[0.875rem] text-muted">{k}</dt><dd className="whitespace-pre-line break-words font-medium text-navy-900">{v}</dd></div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

export function Notes({ kind, id, notes }: { kind: "enquiry" | "booking"; id: string; notes: Note[] }) {
  const { run, busy } = useAdmin();
  const [text, setText] = useState("");
  return (
    <Panel title="Internal notes">
      <form
        className="border-b border-line p-5"
        onSubmit={async (e) => { e.preventDefault(); if (text.trim() && (await run(backend.addNote(kind, id, text.trim()), "Note added"))) setText(""); }}
      >
        <label htmlFor="note" className="sr-only">New note</label>
        <textarea id="note" rows={3} maxLength={2000} className="field !text-base" placeholder="Only you can see these" value={text} onChange={(e) => setText(e.target.value)} />
        <button disabled={!text.trim() || busy} className={smallButton("navy", "mt-2.5")}>Add note</button>
      </form>
      {notes.length ? (
        <ul>{notes.map((n) => <li key={n.id} className="border-b border-line px-5 py-4 last:border-0"><p className="whitespace-pre-line break-words">{n.body}</p><p className="mt-1 text-[0.875rem] text-muted">{formatTimestamp(n.createdAt)}</p></li>)}</ul>
      ) : <Empty>No notes yet.</Empty>}
    </Panel>
  );
}

export function Filters({ query, onQuery, status, onStatus, options, counts }: {
  query: string; onQuery: (q: string) => void; status: string; onStatus: (s: string) => void;
  options: readonly { value: string; label: string }[]; counts: Record<string, number>;
}) {
  return (
    <div className="mb-5 grid gap-3 xl:grid-cols-[18rem_1fr] xl:items-center">
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input type="search" aria-label="Search by customer name" placeholder="Search by customer name" className="field field-sm !min-h-11 !pl-10" value={query} onChange={(e) => onQuery(e.target.value)} />
      </div>
      <div role="group" aria-label="Filter by status" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ value: "", label: "All" }, ...options].map((o) => (
          <button key={o.value} type="button" aria-pressed={status === o.value} onClick={() => onStatus(o.value)}
            className={clsx("min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-[0.9375rem]", status === o.value ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-navy-900 hover:border-navy-900")}>
            {o.label} <span className="tabular-nums opacity-70">{o.value ? counts[o.value] ?? 0 : Object.values(counts).reduce((a, b) => a + b, 0)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export const countBy = (list: { status: string }[]) => list.reduce<Record<string, number>>((acc, x) => ({ ...acc, [x.status]: (acc[x.status] ?? 0) + 1 }), {});

export function NotFoundRecord({ what, href }: { what: string; href: string }) {
  return (
    <div className="py-20 text-center">
      <p className="title text-2xl text-navy-900">We can’t find that {what}</p>
      <Link href={href} className={smallButton("navy", "mt-5")}>Back to the list</Link>
    </div>
  );
}
