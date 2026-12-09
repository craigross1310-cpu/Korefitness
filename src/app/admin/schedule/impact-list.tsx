"use client";

import { useState } from "react";
import { ChevronDown, Users } from "lucide-react";
import type { AffectedSession } from "../actions";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";

/** Shows which members are booked into the sessions a change will affect. */
export function ImpactList({ sessions, loading, intro }: { sessions: AffectedSession[] | null; loading?: boolean; intro: string }) {
  const [open, setOpen] = useState(false);
  if (loading || sessions === null) {
    return <p className="flex items-center gap-2 rounded-2xl bg-paper px-4 py-3 text-[13px] text-mute"><Spinner className="size-4" /> Checking bookings…</p>;
  }
  const people = sessions.reduce((n, s) => n + s.members.length, 0);
  if (!people) {
    return <p className="rounded-2xl bg-paper px-4 py-3 text-[13px] text-mute">No members are booked into the affected classes — nobody needs to be told.</p>;
  }
  return (
    <div className="rounded-2xl bg-warn-soft/70 ring-1 ring-warn/15">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[13px]">
        <Users className="size-4 shrink-0 text-warn" />
        <span className="flex-1"><span className="font-semibold text-ink">{people} member{people === 1 ? "" : "s"} across {sessions.length} class{sessions.length === 1 ? "" : "es"}.</span> <span className="text-graphite">{intro}</span></span>
        <ChevronDown className={cn("size-4 shrink-0 transition", open && "rotate-180")} />
      </button>
      {open && (
        <ul className="max-h-60 space-y-3 overflow-y-auto border-t border-warn/15 px-4 py-3">
          {sessions.map((s) => (
            <li key={s.id}>
              <p className="text-[12px] font-semibold">{s.label}</p>
              <ul className="mt-1 space-y-0.5">
                {s.members.map((m) => (
                  <li key={m.email + s.id} className="flex justify-between gap-3 text-[12px] text-graphite">
                    <span className="truncate">{m.name}</span>
                    <span className="shrink-0 text-mute">{m.waiting ? "Waiting list" : "Booked"}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
