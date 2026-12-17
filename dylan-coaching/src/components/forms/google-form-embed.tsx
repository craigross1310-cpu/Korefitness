"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, CircleCheck, LockKeyhole } from "lucide-react";
import { forms, type FormKey } from "@/content/site";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

const LOAD_TIMEOUT_MS = 15000;
const SUBMITTED_HEIGHT = 720;

/**
 * Embeds one of Dylan's Google Forms in an iframe.
 *
 * - Submissions go straight to Dylan's Google account, exactly as before.
 * - The iframe is sized to show every question without an inner scrollbar.
 * - Google fires a second `load` when the confirmation page appears; we use it
 *   to shrink the frame, bring the confirmation into view and record a
 *   "submitted" event. No form answers are ever read or sent anywhere else.
 * - If the form can't load (blocked, offline, very slow) a fallback offers to
 *   open it in a new tab.
 */
export function GoogleFormEmbed({ formKey, tone = "light" }: { formKey: FormKey; tone?: "light" | "dark" }) {
  const form = forms[formKey];
  const embedUrl = `${form.url}?embedded=true`;
  const openUrl = `${form.url}?usp=embed_link`;
  const event = form.analyticsKey;

  const wrapRef = useRef<HTMLDivElement>(null);
  const loads = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [slow, setSlow] = useState(false);
  // The iframe is rendered after hydration so its load event is never missed.
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Record when the form is first seen.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          track(`${event}_viewed`);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [event]);

  // Offer the fallback if the form hasn't loaded after a while.
  useEffect(() => {
    if (loaded) return;
    const t = window.setTimeout(() => setSlow(true), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(t);
  }, [loaded]);

  const onLoad = () => {
    loads.current += 1;
    if (loads.current === 1) {
      setLoaded(true);
      setSlow(false);
      track(`${event}_loaded`);
      return;
    }
    if (loads.current === 2) {
      setSubmitted(true);
      track(`${event}_submitted`);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      wrapRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      return;
    }
    // "Submit another response" reloads the full form.
    setSubmitted(false);
  };

  const heightStyle = {
    "--form-h-mobile": `${submitted ? SUBMITTED_HEIGHT : form.embedHeight.mobile}px`,
    "--form-h-desktop": `${submitted ? SUBMITTED_HEIGHT : form.embedHeight.desktop}px`,
  } as CSSProperties;

  const dark = tone === "dark";

  return (
    <div
      ref={wrapRef}
      className={cn(
        "scroll-mt-28 overflow-hidden rounded-[1.75rem] border bg-white shadow-[0_30px_80px_-40px_rgb(13_13_12/0.45)]",
        dark ? "border-cream/10" : "border-ink/10",
      )}
    >
      {/* Frame header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/[0.07] bg-paper px-5 py-3.5 sm:px-7">
        <p className="flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.16em] text-ink/55 uppercase">
          <LockKeyhole className="size-3.5" aria-hidden />
          Secure form · Sent directly to Dylan
        </p>
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track(`${event}_opened_new_tab`, { location: "frame_header" })}
          className="group hidden items-center sm:inline-flex gap-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-ink/55 uppercase hover:text-ink"
        >
          Open in new tab
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </a>
      </div>

      {submitted ? (
        <div role="status" className="flex items-start gap-3 border-b border-olive/15 bg-olive/[0.07] px-5 py-4 text-sm text-olive-deep sm:px-7">
          <CircleCheck className="mt-0.5 size-4.5 shrink-0" aria-hidden />
          <p>
            <strong className="font-semibold">Thank you — your answers are on their way to Dylan.</strong>{" "}
            He&apos;ll be in touch using the details you provided.
          </p>
        </div>
      ) : null}

      <div
        style={heightStyle}
        className="relative h-(--form-h-mobile) transition-[height] duration-700 ease-out-expo md:h-(--form-h-desktop)"
      >
        {!loaded ? <FormSkeleton /> : null}

        {slow && !loaded ? (
          <div className="absolute inset-x-0 top-0 z-10 p-6 sm:p-10">
            <div className="mx-auto max-w-md rounded-2xl border border-ink/10 bg-paper p-6 text-center">
              <p className="font-display text-2xl">Form taking a while?</p>
              <p className="mt-2 text-sm text-ink/65">
                Your connection or browser may be blocking embedded forms. You can complete the same form in a new tab — your
                answers still go straight to Dylan.
              </p>
              <a
                href={openUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track(`${event}_opened_new_tab`, { location: "fallback" })}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[0.7rem] font-semibold tracking-[0.16em] text-cream uppercase hover:bg-graphite"
              >
                Open the form <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        ) : null}

        {mounted ? (
          <iframe
            src={embedUrl}
            title={form.title}
            loading="lazy"
            onLoad={onLoad}
            className={cn(
              "absolute inset-0 h-full w-full transition-opacity duration-700",
              loaded ? "opacity-100" : "opacity-0",
            )}
          >
            Loading…
          </iframe>
        ) : (
          <noscript>
            <div className="relative z-10 p-10 text-center">
              <a href={openUrl} className="font-semibold underline">
                Open the form
              </a>
            </div>
          </noscript>
        )}
      </div>

      <div className="border-t border-ink/[0.07] bg-paper px-5 py-4 text-center text-xs text-ink/55 sm:px-7">
        Trouble viewing the form?{" "}
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track(`${event}_opened_new_tab`, { location: "frame_footer" })}
          className="font-semibold text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
        >
          Open it in a new tab
        </a>
        .
      </div>
    </div>
  );
}

function FormSkeleton() {
  return (
    <div aria-hidden className="absolute inset-0 space-y-4 overflow-hidden p-5 sm:p-8">
      <div className="h-36 animate-pulse rounded-xl bg-ink/[0.05]" />
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-3 rounded-xl border border-ink/[0.06] p-6">
          <div className="h-3 w-1/3 animate-pulse rounded bg-ink/[0.08]" />
          <div className="h-px w-2/3 bg-ink/[0.1]" />
        </div>
      ))}
    </div>
  );
}
