"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, Check, ChevronDown, LoaderCircle } from "lucide-react";
import { submitEnquiry } from "@/app/contact/actions";
import { enquiryOptions } from "@/content/services";
import { site } from "@/content/site";
import {
  contactMethods,
  readEnquiry,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryState,
} from "@/lib/enquiry";
import { cn } from "@/lib/cn";
import { InstagramIcon, Tbc } from "./ui";

const initial: EnquiryState = { status: "idle" };

export function EnquiryForm() {
  const params = useSearchParams();
  const preset = params.get("service");
  const defaultService = enquiryOptions.some((o) => o.value === preset) ? preset! : "";

  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const [clientErrors, setClientErrors] = useState<EnquiryErrors>({});
  const [touched, setTouched] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const serverErrors = state.status === "error" ? state.errors : {};
  const errors: EnquiryErrors = touched ? clientErrors : serverErrors;
  const values = state.status === "error" ? state.values : undefined;

  useEffect(() => {
    if (state.status === "success") successRef.current?.focus();
  }, [state]);

  const revalidate = () => {
    if (!touched || !formRef.current) return;
    setClientErrors(validateEnquiry(readEnquiry(new FormData(formRef.current))));
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const errs = validateEnquiry(readEnquiry(new FormData(e.currentTarget)));
    setTouched(true);
    setClientErrors(errs);
    const first = Object.keys(errs)[0] as EnquiryField | undefined;
    if (first) {
      e.preventDefault();
      const el = e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`);
      el?.focus();
    }
  };

  if (state.status === "success") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="flex min-h-[36rem] flex-col justify-center rounded-[2rem] bg-ink p-8 text-white outline-none sm:p-12 animate-rise"
      >
        <span className="grid size-16 place-items-center rounded-full bg-white text-ink">
          <Check className="size-7" strokeWidth={2.5} aria-hidden />
        </span>
        <h2 className="display mt-10 text-6xl lg:text-7xl">Thanks, {state.firstName}.</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-white/70">
          Your enquiry has been received. You&rsquo;ll hear back using your preferred contact method.
        </p>
        <p className="mt-6 text-sm text-white/50">
          Reference <span className="font-mono text-white/80">{state.reference}</span>
        </p>
        {site.isDemo && (
          <p className="mt-8 rounded-xl border border-dashed border-tbc/60 bg-tbc/10 p-4 text-sm text-white/80">
            <strong className="font-semibold text-tbc">Demo:</strong> this enquiry was validated but not sent. Connect an
            email service or booking system in <code className="text-white">src/app/contact/actions.ts</code>.
          </p>
        )}
        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href={site.instagram.dmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink uppercase hover:bg-bone"
          >
            <InstagramIcon className="size-4" /> Message on Instagram
          </a>
          <Link
            href="/treatments"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[0.8125rem] font-semibold tracking-[0.08em] uppercase hover:border-white"
          >
            Browse treatments <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  const errorCount = Object.keys(errors).length;

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={onSubmit}
      onChange={revalidate}
      noValidate
      className="relative rounded-[2rem] bg-white p-7 ring-1 ring-ink/5 sm:p-10 lg:p-12"
      aria-describedby="form-intro"
    >
      <h2 className="display text-5xl lg:text-6xl">Send an enquiry</h2>
      <p id="form-intro" className="mt-3 text-sm text-smoke">
        All fields are required unless marked optional.
      </p>

      {errorCount > 0 && (
        <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl bg-blood/10 p-4 text-sm text-blood-deep">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          Please check the {errorCount === 1 ? "highlighted field" : `${errorCount} highlighted fields`} below.
        </div>
      )}

      {/* Honeypot */}
      <div aria-hidden className="pointer-events-none absolute top-0 left-0 h-0 w-0 overflow-hidden opacity-0">
        <label>
          Company <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <Field label="Full name" name="name" error={errors.name} className="sm:col-span-2">
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            defaultValue={values?.name}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={inputClass(!!errors.name)}
          />
        </Field>
        <Field label="Email address" name="email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            defaultValue={values?.email}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={inputClass(!!errors.email)}
          />
        </Field>
        <Field label="Telephone number" name="phone" error={errors.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            defaultValue={values?.phone}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className={inputClass(!!errors.phone)}
          />
        </Field>
        <Field label="What service are you interested in?" name="service" error={errors.service} className="sm:col-span-2">
          <div className="relative">
            <select
              id="service"
              name="service"
              defaultValue={values?.service ?? defaultService}
              aria-invalid={!!errors.service}
              aria-describedby={errors.service ? "service-error" : undefined}
              className={cn(inputClass(!!errors.service), "appearance-none pr-12")}
            >
              <option value="" disabled>
                Choose a treatment or service
              </option>
              {enquiryOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-5 size-4 -translate-y-1/2 text-smoke" aria-hidden />
          </div>
        </Field>

        <fieldset
          className="sm:col-span-2"
          aria-invalid={!!errors.contactMethod}
          aria-describedby={errors.contactMethod ? "contactMethod-error" : undefined}
        >
          <legend className="mb-3 text-sm font-semibold">Preferred contact method</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {contactMethods.map((m) => (
              <label
                key={m.value}
                className={cn(
                  "group relative flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 text-sm transition-colors has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink/40",
                  errors.contactMethod ? "border-blood/60" : "border-ink/15 hover:border-ink/40",
                )}
              >
                <input
                  type="radio"
                  name="contactMethod"
                  value={m.value}
                  defaultChecked={values?.contactMethod === m.value}
                  className="peer sr-only"
                />
                <span aria-hidden className="grid size-4 place-items-center rounded-full border border-current">
                  <span className="size-2 scale-0 rounded-full bg-current transition-transform group-has-[:checked]:scale-100" />
                </span>
                {m.label}
              </label>
            ))}
          </div>
          {errors.contactMethod && <ErrorText id="contactMethod-error">{errors.contactMethod}</ErrorText>}
        </fieldset>

        <Field label="Message" optional name="message" error={errors.message} className="sm:col-span-2">
          <textarea
            id="message"
            name="message"
            rows={5}
            defaultValue={values?.message}
            placeholder="Tell us a little about what's going on, your training, or any questions."
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "message-error" : undefined}
            className={cn(inputClass(!!errors.message), "resize-y py-4")}
          />
        </Field>
      </div>

      <div className="mt-8 rounded-2xl bg-paper p-5 text-sm leading-relaxed text-smoke">
        <p>
          <strong className="font-semibold text-ink">Your privacy.</strong> We only use the details you share to reply
          to your enquiry. They aren&rsquo;t shared with anyone else or used for marketing. Please don&rsquo;t include
          detailed medical information in this form; we&rsquo;ll discuss that with you directly.{" "}
          <Tbc>Link to full privacy notice</Tbc>
        </p>
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-ink">
          <input
            type="checkbox"
            name="consent"
            defaultChecked={values?.consent === "yes"}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? "consent-error" : undefined}
            className="mt-0.5 size-5 shrink-0 accent-ink"
          />
          <span>I agree to HD Performance Clinic using my details to respond to this enquiry.</span>
        </label>
        {errors.consent && <ErrorText id="consent-error">{errors.consent}</ErrorText>}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="group mt-8 inline-flex w-full items-center justify-center gap-3 rounded-full bg-ink px-8 py-4.5 text-[0.8125rem] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-graphite disabled:opacity-70 sm:w-auto"
      >
        {pending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          <>
            Send enquiry
            <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden />
          </>
        )}
      </button>
    </form>
  );
}

function inputClass(invalid: boolean) {
  return cn(
    "w-full rounded-2xl border bg-white px-5 py-3.5 text-[0.95rem] text-ink transition-colors placeholder:text-mist focus:outline-none focus:ring-4",
    invalid ? "border-blood/70 focus:border-blood focus:ring-blood/10" : "border-ink/15 focus:border-ink focus:ring-ink/5",
  );
}

function Field({
  label,
  name,
  error,
  optional,
  className,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-2 flex items-baseline justify-between text-sm font-semibold">
        {label}
        {optional && <span className="text-xs font-normal text-smoke">Optional</span>}
      </label>
      {children}
      {error && <ErrorText id={`${name}-error`}>{error}</ErrorText>}
    </div>
  );
}

function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm text-blood-deep">
      <AlertCircle className="size-3.5 shrink-0" aria-hidden />
      {children}
    </p>
  );
}
