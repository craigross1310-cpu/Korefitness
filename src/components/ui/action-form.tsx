"use client";

import { createContext, startTransition, useContext, useEffect, useRef, type ComponentProps } from "react";
import type { ActionState } from "@/lib/action-state";

const PendingContext = createContext(false);
export const useActionFormPending = () => useContext(PendingContext);

type Props = Omit<ComponentProps<"form">, "action" | "onSubmit"> & {
  action: (data: FormData) => void;
  pending?: boolean;
  /** Clear the fields after a successful submit (e.g. password forms). */
  resetOnSuccess?: ActionState;
};

/**
 * A form that submits to a server action without React's automatic reset.
 * React 19 clears uncontrolled fields after every `<form action>` submission —
 * including ones that come back with validation errors — so members would lose
 * what they typed. Once hydrated, submissions go through onSubmit (which
 * prevents React's own handling and so the reset); before that, the native
 * server-action post still works.
 */
export function ActionForm({ action, pending = false, resetOnSuccess, children, ...props }: Props) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnSuccess?.ok) ref.current?.reset();
  }, [resetOnSuccess]);
  return (
    <PendingContext value={pending}>
      <form
        ref={ref}
        {...props}
        // Without JavaScript (or before hydration) the browser posts straight to
        // the server action; never falls back to a GET that would put fields in the URL.
        action={action}
        onSubmit={(e) => {
          e.preventDefault();
          if (pending) return;
          const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
          startTransition(() => action(data));
        }}
      >
        {children}
      </form>
    </PendingContext>
  );
}
