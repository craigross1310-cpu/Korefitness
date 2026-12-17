"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { InstagramIcon as Instagram } from "@/components/ui/instagram-icon";
import { brand, heroTone, nav, social } from "@/content/site";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/button";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const tone = heroTone[pathname] ?? "dark";
  const solid = scrolled || open;
  const light = !solid && tone === "light";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu after navigating.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock scrolling, close on Escape and move focus into the menu while open.
  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const first = panelRef.current?.querySelector<HTMLElement>("a");
    first?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-cream focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>

      <div
        className={cn(
          "relative z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
          solid ? "border-b border-cream/10 bg-ink/85 backdrop-blur-xl" : "border-b border-transparent bg-transparent",
        )}
      >
        <div
          className={cn(
            "container-x flex items-center justify-between transition-[height] duration-500",
            solid ? "h-16 md:h-[4.5rem]" : "h-20 md:h-24",
          )}
        >
          <Link
            href="/"
            className={cn("relative z-10 transition-colors duration-500", light ? "text-ink" : "text-cream")}
            aria-label={`${brand.fullName} — home`}
          >
            <Wordmark />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative block px-4 py-2 text-[0.7rem] font-semibold tracking-[0.2em] uppercase transition-colors duration-300",
                        light ? "text-ink/60 hover:text-ink" : "text-cream/60 hover:text-cream",
                        active && (light ? "text-ink" : "text-cream"),
                      )}
                    >
                      {item.label}
                      <span
                        aria-hidden
                        className={cn(
                          "absolute inset-x-4 -bottom-0.5 h-px origin-left transition-transform duration-500 ease-out-expo",
                          light ? "bg-ink" : "bg-olive-light",
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <ButtonLink
              href="/apply"
              variant={light ? "dark" : "primary"}
              className="hidden sm:inline-flex"
              track="apply_now"
              trackLocation="header"
            >
              Apply now
            </ButtonLink>

            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className={cn(
                "relative grid size-12 place-items-center rounded-full border transition-colors duration-300 lg:hidden",
                light ? "border-ink/15 text-ink" : "border-cream/20 text-cream",
              )}
            >
              <span className="relative block h-3 w-5">
                <span
                  className={cn(
                    "absolute left-0 h-[1.5px] w-5 bg-current transition-transform duration-500 ease-out-expo",
                    open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 h-[1.5px] bg-current transition-all duration-500 ease-out-expo",
                    open ? "top-1/2 w-5 -translate-y-1/2 -rotate-45" : "top-full w-3.5 -translate-y-full",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col bg-ink text-cream lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.5, ease: [0.76, 0, 0.24, 1] } }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="hairline-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
            <nav aria-label="Mobile" className="container-x relative flex flex-1 flex-col justify-center pt-24 pb-8">
              <ul className="space-y-1">
                {nav.map((item, i) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href} className="overflow-hidden">
                      <motion.div
                        initial={{ y: "110%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "110%", transition: { duration: 0.3 } }}
                        transition={{ delay: 0.25 + i * 0.06, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className="group flex items-baseline gap-4 py-1"
                        >
                          <span className="eyebrow w-8 shrink-0 text-cream/40 tabular-nums">0{i + 1}</span>
                          <span
                            className={cn(
                              "font-display text-[clamp(2rem,10vw,4.5rem)] leading-[1] transition-colors",
                              active ? "text-olive-light" : "text-cream group-hover:text-olive-light",
                            )}
                          >
                            {item.label}
                          </span>
                        </Link>
                      </motion.div>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <motion.div
              className="container-x relative flex flex-col gap-5 border-t border-cream/10 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.55, duration: 0.6 }}
            >
              <a
                href={social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                data-track-location="mobile_menu"
                className="inline-flex items-center gap-2.5 text-sm text-cream/70 hover:text-cream"
              >
                <Instagram className="size-4" aria-hidden />
                {social.instagram.handle}
              </a>
              <ButtonLink href="/apply" variant="primary" size="lg" track="apply_now" trackLocation="mobile_menu">
                Apply for coaching
              </ButtonLink>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
