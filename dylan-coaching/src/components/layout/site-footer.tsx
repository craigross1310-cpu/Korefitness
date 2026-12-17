import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/ui/instagram-icon";
import { brand, nav, social } from "@/content/site";
import { coachingSubPages } from "@/content/services";
import { ButtonLink } from "@/components/ui/button";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="grain relative overflow-hidden bg-ink text-cream">
      <div className="container-x relative pt-20 pb-10 md:pt-28">
        <div className="grid gap-14 border-b border-cream/10 pb-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-6 text-olive-light">Take the first step</p>
            <p className="font-display text-display-sm max-w-xl text-balance">
              Ready to build the body <span className="font-accent text-olive-light">&amp;</span> change the standard?
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/apply" size="lg" track="apply_for_coaching" trackLocation="footer">
                Apply for coaching
              </ButtonLink>
              <ButtonLink href="/apply#enquire" variant="outline-light" size="lg" track="enquire" trackLocation="footer">
                Ask a question
              </ButtonLink>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 lg:col-span-4 lg:col-start-7">
            <div>
              <p className="eyebrow mb-6 text-cream/40">Explore</p>
              <ul className="space-y-3">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="link-underline text-lg text-cream/80 hover:text-cream">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-6 text-cream/40">Coaching</p>
              <ul className="space-y-3">
                {coachingSubPages.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="link-underline text-lg text-cream/80 hover:text-cream">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="lg:col-span-2">
            <p className="eyebrow mb-6 text-cream/40">Follow</p>
            <a
              href={social.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="footer"
              className="group flex items-center gap-3"
            >
              <span className="relative size-12 overflow-hidden rounded-full ring-1 ring-cream/15">
                <Image src={brand.avatar.src} alt="" fill sizes="48px" className="object-cover" />
              </span>
              <span className="text-sm leading-snug">
                <span className="flex items-center gap-1.5 text-cream/90 group-hover:text-cream">
                  <Instagram className="size-3.5" aria-hidden /> Instagram
                  <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                </span>
                <span className="text-cream/50">{social.instagram.handle}</span>
              </span>
            </a>
          </div>
        </div>

        <div aria-hidden className="font-display pointer-events-none mt-12 text-[13.2vw] leading-[0.85] whitespace-nowrap 2xl:text-[12rem] tracking-tight text-cream/[0.06] select-none">
          The OG Coach
        </div>

        <div className="mt-10 flex flex-col gap-4 text-xs text-cream/45 md:flex-row md:items-center md:justify-between">
          <Link href="/" aria-label="Home" className="text-cream/80">
            <Wordmark />
          </Link>
          <p>© {year} {brand.fullName}. All rights reserved.</p>
          <p className="max-w-sm md:text-right">
            Results vary from person to person and depend on individual circumstances, consistency and commitment.
          </p>
        </div>
      </div>
    </footer>
  );
}
