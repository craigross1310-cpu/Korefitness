"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { booking, nav, studio } from "@/data/studio";
import { Wordmark } from "./wordmark";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 320 && y > prev && !open);
  });

  // Close the menu on navigation (tracking the last path in state, not an effect)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-ivory focus:px-4 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-700",
          scrolled || open ? "bg-ink/85 backdrop-blur-xl border-b border-ivory/8" : "bg-transparent border-b border-transparent",
        )}
      >
        <div className="mx-auto flex h-18 max-w-[1600px] items-center justify-between px-5 md:h-22 md:px-10">
          <Link href="/" aria-label={`${studio.name}, home`} className="relative z-10 text-[13px] md:text-[15px] text-ivory">
            <Wordmark />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {nav.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn("eyebrow relative py-2 text-ivory/75 transition-colors hover:text-ivory", active && "text-ivory")}
                    >
                      {item.label}
                      {active && (
                        <motion.span layoutId="nav-active" className="absolute -bottom-0.5 left-0 right-[0.32em] h-px bg-champagne" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="relative z-10 flex items-center gap-3">
            <a
              href={booking.schedule}
              target="_blank"
              rel="noopener noreferrer"
              className="group hidden sm:inline-flex h-11 items-center gap-2 bg-ivory px-5 eyebrow text-ink transition-colors hover:bg-glow"
            >
              Book a class
              <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span className="sr-only">(opens booking site in a new tab)</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex h-11 w-11 items-center justify-center text-ivory lg:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span className="relative block h-3 w-7" aria-hidden>
                <span className={cn("absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500", open && "translate-y-[6px] rotate-45")} />
                <span className={cn("absolute bottom-0 right-0 h-px bg-current transition-all duration-500", open ? "w-full -translate-y-[5px] -rotate-45" : "w-4")} />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col bg-ink pt-24 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease }}
          >
            <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6">
              <ul className="border-t border-ivory/10">
                {[{ href: "/", label: "Home" }, ...nav].map((item, i) => (
                  <motion.li
                    key={item.href}
                    className="border-b border-ivory/10"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease }}
                  >
                    <Link
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="flex items-baseline justify-between py-5"
                    >
                      <span className={cn("display text-[1.65rem]", pathname === item.href ? "text-ivory" : "text-ivory/70")}>{item.label}</span>
                      <span className="eyebrow text-champagne tabular-nums">0{i + 1}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="space-y-4 px-6 pb-10 pt-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <a
                href={booking.schedule}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-14 w-full items-center justify-center gap-2 bg-ivory eyebrow text-ink"
              >
                Book a class <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4" />
              </a>
              <div className="flex justify-between eyebrow text-ivory/50">
                <a href={`mailto:${studio.email}`}>Email</a>
                <a href={studio.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a>
                <span>Glasgow G52</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
