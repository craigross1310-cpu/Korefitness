"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, Clock, Hourglass, Lock, Users, X } from "lucide-react";
import type { TimetableSession, AccessState } from "@/lib/data/member";
import { bookClass, cancelBooking, joinWaitlist, leaveWaitlist } from "@/app/(member)/actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CapacityBar } from "@/components/ui/progress";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/cn";
import { availabilityLabel } from "@/lib/availability";
import type { ActionState } from "@/lib/action-state";

type Props = { session: TimetableSession; access: AccessState; compact?: boolean };

export function ClassCard({ session: s, access, compact }: Props) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionState>(null);
  const [confirming, setConfirming] = useState(false);

  const run = (fn: () => Promise<ActionState>) =>
    start(async () => {
      setResult(null);
      const r = await fn();
      setResult(r);
      setConfirming(false);
    });

  const now = Date.now();
  const started = new Date(s.startsAt).getTime() <= now;
  const finished = new Date(s.endsAt).getTime() <= now;
  const full = s.booked >= s.capacity;
  const remaining = Math.max(s.capacity - s.booked, 0);
  const booked = Boolean(s.myBookingId);
  const waiting = s.myWaitlistPosition != null;
  const cancelled = s.status === "cancelled";

  let action: React.ReactNode = null;
  if (cancelled) {
    action = null;
  } else if (started) {
    action = <span className="text-[13px] text-mute">{finished ? "Finished" : "In progress"}</span>;
  } else if (booked) {
    action = confirming ? (
      <div className="flex gap-2">
        <Button size="sm" variant="ghost" onClick={() => setConfirming(false)} disabled={pending}>Keep</Button>
        <Button size="sm" variant="danger" loading={pending} onClick={() => run(() => cancelBooking(s.myBookingId!))}>Cancel booking</Button>
      </div>
    ) : (
      <Button size="sm" variant="secondary" onClick={() => setConfirming(true)}>Cancel</Button>
    );
  } else if (waiting) {
    action = (
      <Button size="sm" variant="secondary" loading={pending} onClick={() => run(() => leaveWaitlist(s.id))}>Leave list</Button>
    );
  } else if (access === "suspended") {
    action = <span className="text-[13px] text-mute">Account paused</span>;
  } else if (access === "no_membership") {
    action = <Link href="/membership" className="text-[13px] font-medium underline underline-offset-4">Get membership</Link>;
  } else if (access === "payment_issue") {
    action = <Link href="/membership" className="text-[13px] font-medium text-bad underline underline-offset-4">Fix payment</Link>;
  } else if (!s.included) {
    action = (
      <Link href="/membership" className="flex items-center gap-1.5 text-[13px] text-mute hover:text-ink">
        <Lock className="size-3.5" /> {compact ? "Not in plan" : "Not in your plan"}
      </Link>
    );
  } else if (!s.bookable) {
    action = <span className="text-[13px] text-mute">Opens soon</span>;
  } else if (s.weekFull) {
    action = <span className="text-[13px] text-mute">{compact ? "Week used" : "Weekly sessions used"}</span>;
  } else if (full) {
    action = (
      <Button size="sm" variant="secondary" loading={pending} onClick={() => run(() => joinWaitlist(s.id))}>
        <Hourglass className="size-3.5" /> Join waiting list
      </Button>
    );
  } else {
    action = (
      <Button size="sm" loading={pending} onClick={() => run(() => bookClass(s.id))}>
        Book
      </Button>
    );
  }

  const status = cancelled ? (
    <Badge tone="bad">Cancelled</Badge>
  ) : booked ? (
    <Badge tone="dark"><Check className="size-3" strokeWidth={3} /> Booked</Badge>
  ) : waiting ? (
    <Badge tone="warn">Waiting list #{s.myWaitlistPosition}</Badge>
  ) : full && !started && !compact ? (
    <Badge tone="neutral">Full</Badge>
  ) : null;

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-2xl bg-white ring-1 transition-all duration-300",
        booked ? "ring-ink/80 shadow-lift" : "ring-line shadow-soft hover:ring-sand",
        (cancelled || finished) && "opacity-60",
        compact ? "p-3.5" : "p-4 sm:p-5",
      )}
    >
      {booked && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ink" />}
      <div className={cn("flex gap-4", compact ? "flex-col gap-2.5" : "items-center")}>
        <div className={cn("shrink-0", !compact && "w-[68px]")}>
          <p className={cn("tabular font-display font-semibold leading-none", compact ? "text-lg" : "text-[22px]")}>{formatTime(s.startsAt)}</p>
          <p className="mt-1 flex items-center gap-1 text-[12px] text-mute">
            <Clock className="size-3" />
            {Math.round((new Date(s.endsAt).getTime() - new Date(s.startsAt).getTime()) / 60000)} min
          </p>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={cn("truncate font-semibold tracking-tight", compact ? "text-[14px]" : "text-[15px]")}>{s.name}</h3>
            {s.isOneOff && !cancelled && <Badge tone="outline">Special</Badge>}
            {!compact && status}
          </div>
          {s.focus && !cancelled && <p className="truncate text-[13px] text-mute">{s.focus}</p>}
          {cancelled ? (
            <p className="mt-1 text-[13px] text-mute">{s.cancellationReason ?? "This class won't run."}</p>
          ) : (
            <>
              <p className={cn("mt-1 flex items-center gap-1.5 text-[13px]", full ? "text-ink font-medium" : "text-mute")}>
                <Users className="size-3.5" />
                <span className="tabular">{availabilityLabel(s)}</span>
              </p>
              <CapacityBar booked={s.booked} capacity={s.capacity} className="mt-2.5 max-w-56" />
            </>
          )}
          {s.notes && !cancelled && <p className="mt-2 text-[13px] text-mute">{s.notes}</p>}
          {compact && status && <div className="mt-2">{status}</div>}
        </div>

        {action && <div className={cn("shrink-0", compact && "pt-1 [&_button]:w-full")}>{action}</div>}
      </div>

      {result?.message && (
        <p role="status" className={cn("mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-[13px] animate-fade-in", result.ok ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad")}>
          {result.ok ? <Check className="mt-0.5 size-3.5 shrink-0" /> : <X className="mt-0.5 size-3.5 shrink-0" />}
          {result.message}
        </p>
      )}
    </article>
  );
}
