"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Check, Search, UserMinus, X } from "lucide-react";
import { adminAddBooking, adminRemoveBooking, promoteWaitlistEntry, removeWaitlistEntry, searchMembers, setAttendance } from "../../actions";
import type { ActionState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox, Input } from "@/components/ui/form";
import { FormMessage } from "@/components/ui/notice";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/cn";

type Booking = { id: string; status: string; source: string; userId: string; name: string; email: string; phone: string | null };

export function RosterRow({ booking: b, started, cancelled }: { booking: Booking; started: boolean; cancelled: boolean }) {
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);
  const [notify, setNotify] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const run = (fn: () => Promise<ActionState>) => start(async () => { const r = await fn(); if (!r?.ok) setErr(r?.message ?? "Failed"); });

  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        <Avatar name={b.name} className="size-9 text-[12px]" />
        <div className="min-w-0 flex-1">
          <Link href={`/admin/members/${b.userId}`} className="block truncate text-[14px] font-medium hover:underline">{b.name}</Link>
          <p className="truncate text-[12px] text-mute">{b.phone ?? b.email}{b.source !== "member" && ` · ${b.source === "admin" ? "added by you" : "from waiting list"}`}</p>
        </div>
        {started && !cancelled ? (
          <div className="flex gap-1" role="group" aria-label="Attendance">
            {([["attended", "Attended", Check], ["no_show", "No-show", X]] as const).map(([st, label, Icon]) => (
              <button key={st} disabled={pending} onClick={() => run(() => setAttendance(b.id, b.status === st ? "confirmed" : st))}
                className={cn("flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-medium ring-1 transition",
                  b.status === st ? (st === "attended" ? "bg-ok text-white ring-ok" : "bg-bad text-white ring-bad") : "ring-line text-mute hover:text-ink")}>
                <Icon className="size-3.5" /> <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        ) : !cancelled ? (
          <Button size="sm" variant="ghost" onClick={() => setConfirm(!confirm)} aria-label={`Remove ${b.name}`}><UserMinus className="size-4" /></Button>
        ) : (
          <Badge>Released</Badge>
        )}
      </div>
      {confirm && (
        <div className="mt-3 flex flex-col gap-3 rounded-xl bg-paper p-3 sm:flex-row sm:items-center sm:justify-between">
          <Checkbox checked={notify} onChange={(e) => setNotify(e.target.checked)} label="Email them" />
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Keep</Button>
            <Button size="sm" variant="danger" loading={pending} onClick={() => run(() => adminRemoveBooking(b.id, notify))}>Remove from class</Button>
          </div>
        </div>
      )}
      {err && <p className="mt-2 text-[12px] text-bad">{err}</p>}
    </li>
  );
}

export function WaitlistRow({ entry, full }: { entry: { id: string; position: number; name: string; joined: string }; full: boolean }) {
  const [pending, start] = useTransition();
  const [r, setR] = useState<ActionState>(null);
  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        <span className="tabular grid size-7 shrink-0 place-items-center rounded-full bg-bone text-[12px] font-semibold">{entry.position}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium">{entry.name}</p>
          <p className="text-[12px] text-mute">Joined {entry.joined}</p>
        </div>
        <Button size="sm" variant="secondary" loading={pending} onClick={() => start(async () => setR(await promoteWaitlistEntry(entry.id, full)))} title={full ? "Adds them even though the class is full" : undefined}>
          {full ? "Add anyway" : "Book in"}
        </Button>
        <Button size="sm" variant="ghost" aria-label="Remove from waiting list" disabled={pending} onClick={() => start(async () => setR(await removeWaitlistEntry(entry.id)))}><X className="size-4" /></Button>
      </div>
      {r && !r.ok && <p className="mt-2 text-[12px] text-bad">{r.message}</p>}
    </li>
  );
}

export function AddMemberToClass({ sessionId }: { sessionId: string }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ id: string; full_name: string; email: string }[]>([]);
  const [override, setOverride] = useState(false);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>(null);

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); return; }
    const t = setTimeout(() => searchMembers(q).then(setResults), 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="space-y-3">
      <FormMessage state={result} />
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ash" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="pl-10" aria-label="Search members" />
      </div>
      {results.length > 0 && (
        <ul className="divide-y divide-line rounded-xl ring-1 ring-line">
          {results.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium">{m.full_name || m.email}</p>
                <p className="truncate text-[12px] text-mute">{m.email}</p>
              </div>
              <Button size="sm" loading={pending} onClick={() => start(async () => {
                const r = await adminAddBooking(sessionId, m.id, override);
                setResult(r);
                if (r?.ok) { setQ(""); setResults([]); }
              })}>Add</Button>
            </li>
          ))}
        </ul>
      )}
      <Checkbox checked={override} onChange={(e) => setOverride(e.target.checked)} label="Override limits" description="Allow even if the class is full or not in their membership." />
    </div>
  );
}
