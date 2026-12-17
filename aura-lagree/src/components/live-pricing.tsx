"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ArketaEmbed } from "./arketa-embed";
import { booking } from "@/data/studio";

/** Opens the official Arketa pricing widget in place, so visitors can buy without leaving the site. */
export function LivePricing() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="live-pricing"
        className="group flex w-full items-center justify-between gap-6 border border-ink/15 bg-paper p-6 text-left transition-colors hover:border-ink/40 md:p-8"
      >
        <span>
          <span className="eyebrow text-umber">Official checkout</span>
          <span className="mt-2 block text-xl md:text-2xl">{open ? "Hide" : "Open"} live pricing &amp; secure checkout</span>
          <span className="mt-1 block text-sm text-ink/55">Powered by {booking.provider}, the studio&apos;s booking system. Payment happens there, never on this site.</span>
        </span>
        <ChevronDown aria-hidden strokeWidth={1.25} className={`size-7 shrink-0 transition-transform duration-500 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="live-pricing"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ArketaEmbed kind="pricing" title="Aura Lagree live pricing and checkout (Arketa)" className="mt-3" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
