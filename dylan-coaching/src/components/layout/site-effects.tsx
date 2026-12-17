"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";

/**
 * Page-wide behaviour that needs the browser:
 *  - reveals `[data-reveal]` elements as they scroll into view
 *  - reports clicks on `[data-track]` links and Instagram links
 */
export function SiteEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pending = () => document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)");

    if (reduce || !("IntersectionObserver" in window)) {
      pending().forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const observeAll = () => pending().forEach((el) => io.observe(el));
    observeAll();

    // Pick up content rendered after navigation or by client components.
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>("a");
      if (!link) return;
      const cta = link.dataset.track;
      if (cta) {
        track("cta_click", { cta, location: link.dataset.trackLocation, href: link.getAttribute("href") ?? undefined });
      }
      if (link.hostname.endsWith("instagram.com") || link.hostname === "ig.me") {
        track("instagram_click", { location: link.dataset.trackLocation });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
