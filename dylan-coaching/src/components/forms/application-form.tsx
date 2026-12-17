"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CircleAlert, LoaderCircle, LockKeyhole } from "lucide-react";
import { forms, social, type FormKey } from "@/content/site";
import { applicationSteps, isVisible, validate, type Question } from "@/content/application-form";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * Multi-step application form, styled to match the site. On submit, the
 * answers go to /api/apply, which passes them straight into Dylan's Google
 * Form, so responses arrive in his Google account as before.
 */
export function ApplicationForm({ formKey }: { formKey: FormKey }) {
  const form = forms[formKey];
  const steps = applicationSteps[formKey];
  const event = form.analyticsKey;
  const uid = useId();
  const reduce = useReducedMotion();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [company, setCompany] = useState("");
  const [direction, setDirection] = useState(1);

  const rootRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const firstRender = useRef(true);
  // Set when the step changes; the new heading takes focus once it mounts
  // (it appears after the previous step's exit animation).
  const focusHeading = useRef(false);
  const headingRef = (el: HTMLHeadingElement | null) => {
    if (el && focusHeading.current) {
      focusHeading.current = false;
      el.focus({ preventScroll: true });
    }
  };

  const current = steps[step]!;
  const visible = current.questions.filter((q) => isVisible(q, answers));
  const last = step === steps.length - 1;
  const fieldId = (name: string) => `${uid}-${name}`;

  // Record when the form is first seen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          track(`${event}_viewed`);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [event]);

  // After changing step, bring the top of the form back into view (clear of the sticky header).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = rootRef.current;
    if (el && el.getBoundingClientRect().top < 96) {
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }, [step, status, reduce]);

  const goTo = (next: number) => {
    focusHeading.current = true;
    setStep(next);
  };

  const setAnswer = (name: string, value: string) => {
    if (!started.current) {
      started.current = true;
      track(`${event}_started`);
    }
    setAnswers((a) => ({ ...a, [name]: value }));
    if (errors[name]) setErrors(({ [name]: _removed, ...rest }) => rest);
  };

  const checkStep = () => {
    const found: Record<string, string> = {};
    for (const q of visible) {
      const message = validate(q, answers[q.name]);
      if (message) found[q.name] = message;
    }
    setErrors(found);
    const first = visible.find((q) => found[q.name]);
    if (first) {
      requestAnimationFrame(() => document.getElementById(fieldId(first.name))?.focus());
      return false;
    }
    return true;
  };

  const goBack = () => {
    setDirection(-1);
    setErrors({});
    goTo(Math.max(0, step - 1));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending" || !checkStep()) return;

    if (!last) {
      track(`${event}_step_completed`, { step: step + 1 });
      setDirection(1);
      goTo(step + 1);
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form: formKey, answers, company }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; field?: string; message?: string };
      if (res.ok && data.ok) {
        focusHeading.current = true;
        setStatus("sent");
        track(`${event}_submitted`);
        return;
      }
      // The server found a problem with one answer: take the visitor back to it.
      if (res.status === 422 && data.field) {
        const target = steps.findIndex((s) => s.questions.some((q) => q.name === data.field));
        if (target >= 0) {
          setDirection(target < step ? -1 : 1);
          goTo(target);
          setErrors({ [data.field]: data.message ?? "Please check this answer." });
          setStatus("idle");
          return;
        }
      }
      setStatus("error");
      track(`${event}_failed`);
    } catch {
      setStatus("error");
      track(`${event}_failed`);
    }
  };

  const firstName = (answers.fullName ?? "").trim().split(/\s+/)[0];

  return (
    <div
      ref={rootRef}
      className="scroll-mt-28 overflow-hidden rounded-[1.75rem] border border-ink/10 bg-paper text-ink shadow-[0_30px_80px_-40px_rgb(13_13_12/0.45)]"
    >
      {status === "sent" ? (
        <div role="status" className="px-6 py-16 text-center sm:px-12 sm:py-24">
          <motion.span
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto grid size-20 place-items-center rounded-full bg-olive text-cream"
          >
            <Check className="size-9" strokeWidth={2} aria-hidden />
          </motion.span>
          <h3 ref={headingRef} tabIndex={-1} className="font-display mt-8 text-display-sm outline-none">
            Application sent.
          </h3>
          <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-ink/70">
            Thank you{firstName ? `, ${firstName}` : ""}. Your answers are with Dylan, and he&apos;ll be in touch using the
            details you gave.
          </p>
          <a
            href={social.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            data-track-location={`${event}_success`}
            className="mt-10 inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-[0.7rem] font-semibold tracking-[0.16em] uppercase transition-colors hover:border-ink/40"
          >
            Follow Dylan on Instagram <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit} aria-labelledby={`${uid}-heading`}>
          {/* Progress */}
          <div className="border-b border-ink/[0.07] px-6 pt-6 pb-5 sm:px-10">
            <div className="flex items-center justify-between gap-4">
              <p className="eyebrow text-ink/50">
                Step {step + 1} of {steps.length}
              </p>
              <p className="flex items-center gap-1.5 text-[0.68rem] font-medium text-ink/45">
                <LockKeyhole className="size-3.5" aria-hidden />
                Sent directly to Dylan
              </p>
            </div>
            <ol className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
              {steps.map((s, i) => (
                <li key={s.title}>
                  <span className="sr-only">
                    {s.title}: {i < step ? "complete" : i === step ? "current step" : "not started"}
                  </span>
                  <span aria-hidden className="block h-1 overflow-hidden rounded-full bg-ink/10">
                    <span
                      className="block h-full rounded-full bg-olive transition-[width] duration-700 ease-out-expo"
                      style={{ width: i < step ? "100%" : i === step ? "45%" : "0%" }}
                    />
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "mt-2 hidden text-[0.68rem] font-semibold transition-colors sm:block",
                      i <= step ? "text-ink/70" : "text-ink/30",
                    )}
                  >
                    {s.title}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Questions */}
          <div className="relative overflow-hidden px-6 py-8 sm:px-10 sm:py-10">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: direction * 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: direction * -32 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <h3
                  id={`${uid}-heading`}
                  ref={headingRef}
                  tabIndex={-1}
                  className="font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-none outline-none"
                >
                  {current.title}
                </h3>
                <p className="mt-3 max-w-lg leading-relaxed text-ink/60">{current.intro}</p>

                <div className="mt-8 grid gap-x-5 gap-y-6 sm:grid-cols-2">
                  {visible.map((q) => (
                    <Field
                      key={q.name}
                      q={q}
                      id={fieldId(q.name)}
                      value={answers[q.name] ?? ""}
                      error={errors[q.name]}
                      onChange={(v) => setAnswer(q.name, v)}
                    />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Spam trap: hidden from people, often filled in by bots. */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Company
                <input tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
              </label>
            </div>
          </div>

          {status === "error" ? (
            <div role="alert" className="mx-6 mb-6 flex gap-3 rounded-2xl border border-alert/25 bg-alert/[0.06] p-4 text-sm text-alert sm:mx-10">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              <p>
                Sorry — your answers didn&apos;t send. Please try again, or{" "}
                <a
                  href={form.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track(`${event}_opened_new_tab`, { location: "error" })}
                  className="font-semibold underline underline-offset-4"
                >
                  complete the form on Google instead
                </a>
                .
              </p>
            </div>
          ) : null}

          {/* Actions */}
          <div className="flex items-center justify-between gap-4 border-t border-ink/[0.07] bg-cream/60 px-6 py-5 sm:px-10">
            {step > 0 ? (
              <button
                type="button"
                onClick={goBack}
                className="-ml-1 inline-flex h-12 items-center gap-2 rounded-full px-1 text-[0.72rem] font-semibold tracking-[0.16em] text-ink/60 uppercase transition-colors hover:text-ink"
              >
                <ArrowLeft className="size-4" aria-hidden />
                Back
              </button>
            ) : (
              <span className="text-xs text-ink/45">Takes about 5 minutes</span>
            )}
            <button
              type="submit"
              disabled={status === "sending"}
              className="group inline-flex h-13 items-center gap-3 rounded-full bg-ink pr-1.5 pl-5 text-[0.7rem] font-semibold tracking-[0.12em] whitespace-nowrap text-cream uppercase sm:gap-4 sm:pl-6 sm:text-[0.72rem] sm:tracking-[0.16em] transition-colors hover:bg-olive-deep disabled:cursor-wait disabled:opacity-80"
            >
              {status === "sending" ? "Sending…" : last ? "Send application" : "Continue"}
              <span className="grid size-10 place-items-center rounded-full bg-cream text-ink">
                {status === "sending" ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                ) : (
                  <ArrowRight className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5" aria-hidden />
                )}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function Field({
  q,
  id,
  value,
  error,
  onChange,
}: {
  q: Question;
  id: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const errorId = `${id}-error`;
  const wide = !q.half;

  const label = (
    <>
      {q.label}
      {q.required ? (
        <span aria-hidden className="text-olive">
          {" "}
          *
        </span>
      ) : (
        <span className="ml-2 font-normal text-ink/40">Optional</span>
      )}
    </>
  );

  const errorText = error ? (
    <p id={errorId} className="mt-2 flex items-center gap-1.5 text-sm text-alert">
      <CircleAlert className="size-3.5 shrink-0" aria-hidden />
      {error}
    </p>
  ) : null;

  if (q.type === "choice") {
    return (
      <fieldset className="sm:col-span-2" aria-describedby={error ? errorId : undefined} aria-invalid={error ? true : undefined}>
        <legend className="mb-3 text-[0.95rem] font-semibold">{label}</legend>
        <div className={cn("grid gap-3", (q.options?.length ?? 0) > 2 ? "sm:grid-cols-3" : "grid-cols-2")}>
          {q.options?.map((o, i) => {
            const checked = value === o.value;
            return (
              <label key={o.value} className="relative block cursor-pointer">
                <input
                  type="radio"
                  name={q.name}
                  id={i === 0 ? id : undefined}
                  value={o.value}
                  checked={checked}
                  required={q.required}
                  onChange={() => onChange(o.value)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "flex h-full items-start gap-3 rounded-xl border p-4 transition-colors duration-300 peer-focus-visible:ring-4 peer-focus-visible:ring-olive/25",
                    checked ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white hover:border-ink/40",
                    error && !checked && "border-alert/50",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
                      checked ? "border-olive-light bg-olive-light text-ink" : "border-ink/25",
                    )}
                  >
                    {checked ? <Check className="size-3" strokeWidth={3} /> : null}
                  </span>
                  <span>
                    <span className="block font-semibold">{o.label}</span>
                    {o.hint ? (
                      <span className={cn("mt-1 block text-sm leading-snug", checked ? "text-cream/70" : "text-ink/55")}>{o.hint}</span>
                    ) : null}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        {errorText}
      </fieldset>
    );
  }

  const shared = {
    id,
    name: q.name,
    value,
    required: q.required,
    placeholder: q.placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    className: cn(
      "w-full rounded-xl border bg-white px-4 text-base text-ink placeholder:text-ink/30 transition-[border-color,box-shadow] duration-300 outline-none focus:border-olive focus:ring-4 focus:ring-olive/15",
      error ? "border-alert/60" : "border-ink/15 hover:border-ink/30",
    ),
  };

  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="mb-2 block text-[0.95rem] leading-snug font-semibold">
        {label}
      </label>
      {q.type === "textarea" ? (
        <textarea {...shared} rows={3} className={cn(shared.className, "min-h-28 resize-y py-3.5 leading-relaxed [field-sizing:content]")} />
      ) : (
        <input
          {...shared}
          type={q.type === "number" ? "text" : q.type}
          inputMode={q.type === "number" ? "numeric" : q.type === "tel" ? "tel" : q.type === "email" ? "email" : undefined}
          autoComplete={q.autoComplete}
          className={cn(shared.className, "h-14")}
        />
      )}
      {errorText}
    </div>
  );
}
