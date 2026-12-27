"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { backend, type ActionResult } from "@/lib/backend";
import { DEMO_STORAGE_KEY } from "@/lib/backend/demo";
import { isDemo } from "@/lib/config";
import type { AdminData } from "@/lib/types";
import { smallButton } from "../ui";

type Admin = { data: AdminData; busy: boolean; run: (action: Promise<ActionResult>, message: string) => Promise<boolean>; refresh: () => Promise<void> };
const Context = createContext<Admin | null>(null);

export function useAdmin() {
  const value = useContext(Context);
  if (!value) throw new Error("useAdmin must be used inside the dashboard");
  return value;
}

/** Loads everything once, and again whenever something may have changed elsewhere. */
export function AdminProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AdminData | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const refresh = useCallback(async () => {
    try {
      setData(await backend.loadAdmin());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const onFocus = () => void refresh();
    // In the demo, a booking made in another tab appears here straight away.
    const onStorage = (e: StorageEvent) => { if (isDemo && e.key === DEMO_STORAGE_KEY) void refresh(); };
    window.addEventListener("focus", onFocus);
    window.addEventListener("storage", onStorage);
    const poll = isDemo ? undefined : setInterval(onFocus, 60_000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("storage", onStorage);
      clearInterval(poll);
      clearTimeout(timer.current);
    };
  }, [refresh]);

  const run = useCallback(async (action: Promise<ActionResult>, message: string) => {
    setBusy(true);
    const result = await action;
    await refresh();
    setBusy(false);
    setToast({ ok: result.ok, text: result.ok ? message : result.error });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), result.ok ? 3500 : 7000);
    return result.ok;
  }, [refresh]);

  return (
    <>
      {data ? (
        <Context.Provider value={{ data, busy, run, refresh }}>{children}</Context.Provider>
      ) : failed ? (
        <div role="alert" className="py-20 text-center">
          <p className="title text-2xl text-navy-900">The dashboard didn’t load</p>
          <p className="mb-5 mt-1 text-muted">Check your connection and try again.</p>
          <button type="button" onClick={refresh} className={smallButton("navy")}>Try again</button>
        </div>
      ) : (
        <div role="status" className="grid animate-pulse gap-5"><span className="sr-only">Loading</span><div className="h-10 w-56 rounded bg-navy-900/8" /><div className="h-28 rounded-md bg-navy-900/6" /><div className="h-80 rounded-md bg-navy-900/6" /></div>
      )}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center lg:bottom-6">
        {toast && (
          <p className="step-in flex items-center gap-2.5 rounded-md bg-navy-950 px-4 py-3 text-[0.9375rem] text-white shadow-lg">
            {toast.ok ? <CheckCircle2 aria-hidden className="size-5 text-[#7fd0a5]" /> : <XCircle aria-hidden className="size-5 text-[#f2a39c]" />} {toast.text}
          </p>
        )}
      </div>
    </>
  );
}
