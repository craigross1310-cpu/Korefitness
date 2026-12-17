"use client";

import Script from "next/script";
import { useState } from "react";
import { booking } from "@/data/studio";
import { cn } from "@/lib/cn";

/**
 * The studio's official Arketa widget, embedded exactly as Arketa documents it
 * (iframe id "sutraWidgetIframe" + embed.js, which resizes the frame and runs
 * the native cart/checkout). Live availability, booking and payment all stay
 * inside Arketa.
 */
export function ArketaEmbed({
  kind,
  title,
  className,
}: {
  kind: "schedule" | "pricing";
  title: string;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={cn("relative bg-[#e1dccd]", className)}>
      {!loaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-ink/60" aria-hidden>
          <span className="relative h-px w-40 overflow-hidden bg-ink/15">
            <span className="absolute inset-y-0 w-10 animate-tempo bg-umber" />
          </span>
          <span className="eyebrow">Loading live {kind}</span>
        </div>
      )}
      <iframe
        id="sutraWidgetIframe"
        src={booking.embed[kind]}
        title={title}
        width="100%"
        allow="payment"
        allowFullScreen
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className="relative block min-h-[900px] w-full border-0"
      />
      <Script src={booking.embed.script} strategy="lazyOnload" />
    </div>
  );
}
