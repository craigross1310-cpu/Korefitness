import Link from "next/link";
import { KoreLogo, InstagramIcon } from "@/components/brand/logo";

export function SiteFooter({ instagramUrl, handle }: { instagramUrl: string; handle: string }) {
  return (
    <footer className="bg-charcoal text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-14 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <KoreLogo className="h-7 text-white" />
          <p className="mt-4 text-sm text-white/50">Small group training · Glasgow</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/60">
          <Link href="/#memberships" className="hover:text-white">Memberships</Link>
          <Link href="/#timetable" className="hover:text-white">Timetable</Link>
          <Link href="/contact" className="hover:text-white">Contact</Link>
          <Link href="/login" className="hover:text-white">Member sign in</Link>
          <a href={instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white"><InstagramIcon className="size-4" /> @{handle}</a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-6 text-xs text-white/35 sm:px-8">© {new Date().getFullYear()} KORE Fitness Glasgow. All rights reserved.</p>
      </div>
    </footer>
  );
}
