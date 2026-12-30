import Link from "next/link";
import { KoreLogo, InstagramIcon } from "@/components/brand/logo";
import { SITE_NAV } from "./nav-links";

export function SiteFooter({ instagramUrl, handle, tagline }: { instagramUrl: string; handle: string; tagline?: string | null }) {
  return (
    <footer className="bg-charcoal text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-14 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <KoreLogo className="h-7 text-white" />
          <p className="mt-4 text-sm text-white/50">{tagline ?? "Training & nutrition · Glasgow"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/60">
          {SITE_NAV.map((l) => <Link key={l.href} href={l.href} className="hover:text-white">{l.label}</Link>)}
          <Link href="/login" className="hover:text-white">Member sign in</Link>
          <a href={instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white"><InstagramIcon className="size-4" /> @{handle}</a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} Kore Fitness &amp; Nutrition, Glasgow. All rights reserved.</p>
          <p>Built by <a href="https://www.saltrasolutions.com" target="_blank" rel="noopener" className="underline decoration-white/20 underline-offset-4 hover:text-white">Saltra</a></p>
        </div>
      </div>
    </footer>
  );
}
