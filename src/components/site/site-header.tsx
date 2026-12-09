import Link from "next/link";
import { KoreLogo, InstagramIcon } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { getUser } from "@/lib/auth";

export async function SiteHeader({ instagramUrl }: { instagramUrl: string }) {
  const user = await getUser();
  return (
    <header className="absolute inset-x-0 top-0 z-30" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="KORE home"><KoreLogo className="h-5 text-white sm:h-[22px]" /></Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link href="/#memberships" className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-white/70 transition hover:text-white sm:block">Memberships</Link>
          <Link href="/#timetable" className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-white/70 transition hover:text-white sm:block">Timetable</Link>
          <Link href="/contact" className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-white/70 transition hover:text-white sm:block">Contact</Link>
          <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="KORE on Instagram" className="grid size-9 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white">
            <InstagramIcon className="size-[18px]" />
          </a>
          {user ? (
            <ButtonLink href="/dashboard" variant="inverse" size="sm" className="ml-1">Open app</ButtonLink>
          ) : (
            <ButtonLink href="/login" variant="outline-inverse" size="sm" className="ml-1">Sign in</ButtonLink>
          )}
        </nav>
      </div>
    </header>
  );
}
