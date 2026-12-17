"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { booking } from "@/data/studio";

/** Persistent mobile/tablet booking bar: always one tap from the official schedule. */
export function BookingDock() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 420));

  return (
    <motion.div
      initial={false}
      animate={{ y: show ? 0 : 120 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-3 bottom-3 z-40 lg:hidden"
      aria-hidden={!show}
    >
      <div className="flex h-15 items-stretch overflow-hidden border border-ivory/10 bg-ink/90 shadow-2xl shadow-black/40 backdrop-blur-xl">
        {pathname !== "/timetable" ? (
          <Link tabIndex={show ? 0 : -1} href="/timetable" className="flex flex-1 items-center justify-center eyebrow text-ivory/80">
            Timetable
          </Link>
        ) : (
          <Link tabIndex={show ? 0 : -1} href="/pricing" className="flex flex-1 items-center justify-center eyebrow text-ivory/80">
            Pricing
          </Link>
        )}
        <a
          tabIndex={show ? 0 : -1}
          href={booking.schedule}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-[1.4] items-center justify-center gap-2 bg-ivory eyebrow text-ink"
        >
          Book a class <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4" />
        </a>
      </div>
    </motion.div>
  );
}
