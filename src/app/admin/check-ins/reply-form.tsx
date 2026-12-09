"use client";

import { useActionState } from "react";
import { replyToCheckIn } from "../actions";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { FormMessage } from "@/components/ui/notice";

export function CheckInReplyForm({ checkInId }: { checkInId: string }) {
  const [state, action, pending] = useActionState(replyToCheckIn, null);
  if (state?.ok) return <FormMessage state={state} />;
  return (
    <ActionForm action={action} pending={pending} className="space-y-3">
      <input type="hidden" name="check_in_id" value={checkInId} />
      <FormMessage state={state} />
      <label htmlFor={`reply-${checkInId}`} className="sr-only">Reply</label>
      <Textarea id={`reply-${checkInId}`} name="reply" rows={3} placeholder="Reply to their check-in — they'll get it by email." required />
      <div className="flex justify-end"><SubmitButton size="sm" pendingLabel="Sending…">Send reply</SubmitButton></div>
    </ActionForm>
  );
}
