import Link from "next/link";
import { Menu } from "lucide-react";
import { KoreLogo, InstagramIcon } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { getUser } from "@/lib/auth";
import { SITE_NAV } from "./nav-links";

export async function SiteHeader({ instagramUrl }: { instagramUrl: string }) {
  const user = await getUser();
  return (
    <header className="absolute inset-x-0 top-0 z-30" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Kore Fitness & Nutrition home"><KoreLogo className="h-5 text-white sm:h-[22px]" /></Link>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          {SITE_NAV.map((l) => (
            <Link key={l.href} href={l.href} className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-white/70 transition hover:text-white lg:block">{l.label}</Link>
          ))}
          <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram" className="hidden size-9 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white sm:grid">
            <InstagramIcon className="size-[18px]" />
          </a>
          {user ? (
            <ButtonLink href="/dashboard" variant="inverse" size="sm" className="ml-1">Open app</ButtonLink>
          ) : (
            <ButtonLink href="/login" variant="outline-inverse" size="sm" className="ml-1">Sign in</ButtonLink>
          )}
          {/* Small screens: a no-JS disclosure menu. */}
          <details className="group relative lg:hidden">
            <summary aria-label="Menu" className="ml-1 grid size-9 cursor-pointer list-none place-items-center rounded-full text-white/80 ring-1 ring-white/20 transition hover:bg-white/10 [&::-webkit-details-marker]:hidden">
              <Menu className="size-[18px]" />
            </summary>
            <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-2xl bg-white py-2 text-ink shadow-lift ring-1 ring-line animate-fade-in">
              {SITE_NAV.map((l) => (
                <Link key={l.href} href={l.href} className="block px-4 py-2.5 text-[15px] font-medium hover:bg-paper">{l.label}</Link>
              ))}
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 border-t border-line px-4 py-2.5 text-[15px] font-medium hover:bg-paper">
                <InstagramIcon className="size-4" /> Instagram
              </a>
            </div>
          </details>
        </nav>
      </div>
    </header>
  );
}
