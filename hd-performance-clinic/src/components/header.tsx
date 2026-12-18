"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { nav, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { InstagramIcon, Logo } from "./ui";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation.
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

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const solid = scrolled || open;

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 text-white transition-[background-color,backdrop-filter,border-color] duration-500",
        solid ? "border-b border-white/10 bg-ink/85 backdrop-blur-xl" : "border-b border-transparent bg-transparent",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <div
        className={cn(
          "container-x relative z-10 flex items-center justify-between gap-6 transition-[height] duration-500 ease-[var(--ease-out-expo)]",
          scrolled ? "h-[4.5rem]" : "h-[5.5rem] lg:h-24",
        )}
      >
        <Link href="/" aria-label="HD Performance Clinic, home" className="relative z-10 shrink-0">
          <Logo
            height={scrolled ? 46 : 60}
            priority
            className="transition-all duration-500 ease-[var(--ease-out-expo)]"
          />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.slice(0, -1).map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative px-4 py-2 text-[0.78rem] font-medium tracking-[0.12em] uppercase transition-colors",
                  active ? "text-white" : "text-white/60 hover:text-white",
                )}
              >
                <span className="flex items-center gap-2">
                  {item.href === "/blood-testing" && (
                    <span aria-hidden className="size-1.5 rounded-full bg-blood shadow-[0_0_10px] shadow-blood" />
                  )}
                  {item.label}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "absolute right-4 -bottom-0.5 left-4 h-px origin-left bg-white transition-transform duration-500 ease-[var(--ease-out-expo)]",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/contact"
            aria-current={isActive("/contact") ? "page" : undefined}
            className={cn(
              "group hidden items-center gap-2 rounded-full px-5 py-3 text-[0.75rem] font-semibold tracking-[0.12em] uppercase transition-all duration-500 sm:inline-flex",
              isActive("/contact")
                ? "bg-white text-ink ring-2 ring-white/30 ring-offset-2 ring-offset-ink"
                : "bg-white text-ink hover:bg-bone",
            )}
          >
            Contact / Book
            <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative z-10 grid size-12 place-items-center rounded-full border border-white/20 transition-colors hover:border-white lg:hidden"
          >
            <span className="relative block h-3 w-5">
              <span
                className={cn(
                  "absolute left-0 h-px w-5 bg-white transition-all duration-500 ease-[var(--ease-out-expo)]",
                  open ? "top-1.5 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 h-px bg-white transition-all duration-500 ease-[var(--ease-out-expo)]",
                  open ? "top-1.5 w-5 -rotate-45" : "top-3 w-3.5",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 top-0 -z-0 h-[100svh] overflow-y-auto bg-ink lg:hidden"
      >
        <div className="container-x flex min-h-full flex-col pt-28 pb-10">
          <nav aria-label="Mobile">
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {nav.map((item, i) => {
                const active = isActive(item.href);
                return (
                  <li
                    key={item.href}
                    className="animate-rise"
                    style={{ animationDelay: `${80 + i * 60}ms` }}
                  >
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className="group flex items-center justify-between py-5"
                    >
                      <span className={cn("display text-[2.6rem] sm:text-5xl", active ? "text-white" : "text-white/55")}>
                        {item.label}
                      </span>
                      <span className="flex items-center gap-3">
                        {active && <span className="size-2 rounded-full bg-white" aria-hidden />}
                        <ArrowUpRight className="size-6 text-white/40 transition-transform group-hover:rotate-45" aria-hidden />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-auto space-y-4 pt-12 text-sm text-white/60 animate-fade" style={{ animationDelay: "400ms" }}>
            <p className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
              {site.address.full}
            </p>
            <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-white">
              <InstagramIcon className="size-4" />@{site.instagram.handle}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
