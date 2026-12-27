"use client";

import { backend } from "@/lib/backend";
import { formatTimestamp } from "@/lib/dates";
import { smallButton } from "../ui";
import { useAdmin } from "./data";
import { ContactButtons } from "./enquiries";
import { Empty, PageTitle, Panel, SampleTag } from "./parts";

export function Messages() {
  const { data: { messages }, run, busy } = useAdmin();
  const waiting = messages.filter((m) => !m.handled);
  const handled = messages.filter((m) => m.handled);
  const list = (items: typeof messages) => (
    <ul>
      {items.map((m) => (
        <li key={m.id} className="border-b border-line px-5 py-5 last:border-0">
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1"><strong className="font-semibold text-navy-900">{m.fullName}</strong> {m.isSample && <SampleTag />} <span className="text-[0.9375rem] text-muted">{m.topic}, {formatTimestamp(m.createdAt)}</span></p>
          <p className="mt-2 max-w-2xl whitespace-pre-line break-words">{m.message}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ContactButtons phone={m.phone} email={m.email} subject="Your message" />
            <button type="button" disabled={busy} className={smallButton(m.handled ? "outline" : "navy")} onClick={() => run(backend.setMessageHandled(m.id, !m.handled), m.handled ? "Moved back to waiting" : "Marked as dealt with")}>{m.handled ? "Move back to waiting" : "Mark as dealt with"}</button>
          </div>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <PageTitle title="Messages" text="Questions sent through the contact page." />
      <div className="grid gap-6">
        <Panel title={`Waiting for a reply (${waiting.length})`}>{waiting.length ? list(waiting) : <Empty>You’re all caught up.</Empty>}</Panel>
        {handled.length > 0 && <Panel title="Dealt with">{list(handled)}</Panel>}
      </div>
    </>
  );
}
