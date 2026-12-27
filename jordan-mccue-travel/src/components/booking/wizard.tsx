"use client";

import { ArrowLeft, ArrowRight, Check, Pencil } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { FieldErrors } from "@/lib/validation";
import { buttonClass, Container, Notice } from "../ui";

/** Form answers that survive a refresh or an app switch, for this browser tab only. */
export function useDraft<T extends object>(key: string, initial: T, prefill: Partial<T>) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const first = useRef({ initial, prefill });

  useEffect(() => {
    let saved = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(key) ?? "{}");
    } catch {
      // Storage unavailable: start fresh.
    }
    setValue({ ...first.current.initial, ...saved, ...first.current.prefill });
    setReady(true);
    // The link's starting answers are used once, so a refresh can't undo later changes.
    if (Object.keys(first.current.prefill).length) window.history.replaceState(null, "", window.location.pathname);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({ ...value, consent: false }));
    } catch {}
  }, [key, value, ready]);

  const clear = useCallback(() => {
    try {
      sessionStorage.removeItem(key);
    } catch {}
  }, [key]);
  const patch = useCallback((p: Partial<T>) => setValue((v) => ({ ...v, ...p })), []);
  return { value, patch, ready, clear };
}

export type Step = { title: string; intro?: string; fields: readonly string[] };

/** Moves through steps, checking each one before letting the visitor continue. */
export function useSteps<T>(steps: Step[], value: T, check: (v: T, fields?: readonly string[]) => FieldErrors) {
  const [index, setIndex] = useState(0);
  const [reached, setReached] = useState(0);
  const [tried, setTried] = useState(false);
  const errors = tried ? check(value, steps[index].fields) : {};

  const focusFirst = (found: FieldErrors) => {
    const name = steps[index].fields.find((f) => found[f]);
    requestAnimationFrame(() => {
      const el = document.getElementById(`f-${name}`);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center" });
    });
  };
  const go = (to: number) => {
    setTried(false);
    setIndex(to);
    setReached((r) => Math.max(r, to));
  };
  /** True when the current step has no problems; otherwise shows and focuses them. */
  const validate = () => {
    const found = check(value, steps[index].fields);
    if (!Object.keys(found).length) return true;
    setTried(true);
    focusFirst(found);
    return false;
  };
  const next = () => {
    if (!validate()) return;
    // After editing from the review page, go straight back to it if all is still well.
    const last = steps.length - 1;
    const after = steps.findIndex((s, i) => i > index && i < last && Object.keys(check(value, s.fields)).length > 0);
    go(reached === last && after === -1 ? last : index + 1);
  };
  return { index, errors, go, next, validate, back: () => go(index - 1), returning: reached === steps.length - 1 && index < steps.length - 1 };
}

export function WizardShell({
  heading, steps, index, onBack, onNext, onSubmit, submitLabel, submitting, returning, banner, aside, ready, children,
}: {
  heading: string; steps: Step[]; index: number; onBack: () => void; onNext: () => void; onSubmit: () => void;
  submitLabel: string; submitting: boolean; returning: boolean; banner?: string; aside?: ReactNode; ready: boolean; children: ReactNode;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const last = index === steps.length - 1;
  const step = steps[index];

  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    top.current?.scrollIntoView({ block: "start", behavior: "instant" });
    title.current?.focus({ preventScroll: true });
  }, [index]);

  return (
    <div ref={top} className="scroll-mt-[4.5rem]">
      <div className="bg-navy-900 text-white">
        <Container className="py-7 sm:py-9">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="title text-2xl sm:text-3xl">{heading}</h1>
            <p className="shrink-0 tabular-nums text-white/80">Step {index + 1} of {steps.length}</p>
          </div>
          <div role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1} aria-valuetext={`Step ${index + 1} of ${steps.length}: ${step.title}`} className="mt-5 flex gap-1.5">
            {steps.map((s, i) => <span key={s.title} className={`h-1 grow rounded-full transition-colors duration-500 ${i <= index ? "bg-gold" : "bg-white/20"}`} />)}
          </div>
        </Container>
      </div>
      <Container className={aside ? "grid items-start gap-10 py-9 sm:py-14 lg:grid-cols-[1fr_21rem] lg:gap-16" : "max-w-3xl py-9 sm:py-14"}>
        <form
          noValidate
          aria-busy={!ready || submitting}
          onSubmit={(e) => {
            e.preventDefault();
            if (!ready || submitting) return;
            if (last) onSubmit();
            else onNext();
          }}
        >
          <div key={index} className="step-in">
            <h2 ref={title} tabIndex={-1} className="display text-[clamp(2rem,5.5vw,3rem)] text-navy-900 outline-none">{step.title}</h2>
            {step.intro && <p className="mt-3 text-lg text-muted">{step.intro}</p>}
            {banner && <Notice tone="bad" className="mt-6">{banner}</Notice>}
            <div className="mt-8 grid gap-8">{children}</div>
          </div>
          <div className="mt-10 flex items-center justify-between gap-3 border-t border-line pt-6">
            {index > 0 ? (
              <button type="button" onClick={onBack} className={buttonClass("outline")}><ArrowLeft aria-hidden className="size-4" /> Back</button>
            ) : <span />}
            <button type="submit" disabled={!ready || submitting} className={buttonClass(last ? "gold" : "navy")}>
              {last ? (submitting ? "Sending…" : submitLabel) : returning ? "Save and continue" : "Continue"}
              {!last && <ArrowRight aria-hidden className="size-4" />}
            </button>
          </div>
        </form>
        {aside}
      </Container>
    </div>
  );
}

export function ReviewSection({ title, onEdit, rows }: { title: string; onEdit?: () => void; rows: [string, ReactNode][] }) {
  return (
    <section className="rounded-md border border-line bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h3 className="title text-xl text-navy-900">{title}</h3>
        {onEdit && (
          <button type="button" onClick={onEdit} className="-my-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-navy-900 underline decoration-gold decoration-2 underline-offset-4">
            <Pencil aria-hidden className="size-3.5" /> Edit<span className="sr-only"> {title}</span>
          </button>
        )}
      </div>
      <dl className="mt-3">
        {rows.filter(([, v]) => v !== "" && v !== null && v !== undefined).map(([k, v]) => (
          <div key={k} className="grid gap-x-6 border-t border-line py-2.5 sm:grid-cols-[11rem_1fr]">
            <dt className="text-muted">{k}</dt>
            <dd className="whitespace-pre-line break-words font-medium text-navy-900">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Confirmation({ title, reference, children, actions }: { title: string; reference?: string; children: ReactNode; actions: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <>
      <div className="on-dark bg-navy-900 text-white">
        <Container className="max-w-3xl py-14 sm:py-20">
          <span className="grid size-14 place-items-center rounded-full border border-gold text-gold"><Check aria-hidden className="size-6" /></span>
          <h1 ref={ref} tabIndex={-1} className="display mt-6 text-[clamp(2.5rem,7vw,4rem)] outline-none">{title}</h1>
          {reference && (
            <p className="mt-5 text-lg text-white/80">Your reference is <strong className="font-semibold tracking-wide text-gold">{reference}</strong></p>
          )}
        </Container>
      </div>
      <Container className="max-w-3xl py-10 sm:py-14">
        <div className="grid gap-6">{children}</div>
        <div className="mt-9 flex flex-wrap gap-3">{actions}</div>
      </Container>
    </>
  );
}
