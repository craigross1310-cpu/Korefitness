"use client";

import { useState, useTransition } from "react";
import { cancelBooking, leaveWaitlist } from "../actions";
import { Button } from "@/components/ui/button";

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (!confirm) return <Button size="sm" variant="secondary" onClick={() => setConfirm(true)}>Cancel</Button>;
  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex gap-1.5">
        <Button size="sm" variant="ghost" onClick={() => setConfirm(false)} disabled={pending}>Keep</Button>
        <Button
          size="sm"
          variant="danger"
          loading={pending}
          onClick={() => start(async () => {
            const r = await cancelBooking(bookingId);
            if (!r?.ok) { setError(r?.message ?? "Couldn't cancel"); setConfirm(false); }
          })}
        >
          Confirm
        </Button>
      </div>
      {error && <p className="max-w-48 text-right text-[12px] text-bad">{error}</p>}
    </div>
  );
}

export function LeaveWaitlistButton({ sessionId }: { sessionId: string }) {
  const [pending, start] = useTransition();
  return (
    <Button size="sm" variant="secondary" loading={pending} onClick={() => start(async () => { await leaveWaitlist(sessionId); })}>
      Leave
    </Button>
  );
}
