import Link from "next/link";
import { LayoutDashboard, LogOut } from "lucide-react";
import { KoreLogo, InstagramIcon } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { DesktopNav } from "./nav";

export function TopBar({ name, isAdmin, instagramUrl, goals = false }: { name: string; isAdmin: boolean; instagramUrl: string; goals?: boolean }) {
  return (
    <header className="sticky top-0 z-40 bg-charcoal/95 text-white backdrop-blur-xl" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/dashboard" aria-label="KORE home" className="shrink-0">
          <KoreLogo className="h-[18px] text-white" />
        </Link>
        <DesktopNav goals={goals} />
        <div className="flex items-center gap-1.5">
          {isAdmin && (
            <Link href="/admin" className="mr-1 hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-white/70 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white sm:flex">
              <LayoutDashboard className="size-3.5" /> Admin
            </Link>
          )}
          <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="KORE on Instagram" className="grid size-9 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white">
            <InstagramIcon className="size-[18px]" />
          </a>
          <form action="/auth/signout" method="post" className="hidden md:block">
            <button aria-label="Sign out" className="grid size-9 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white">
              <LogOut className="size-[17px]" strokeWidth={1.7} />
            </button>
          </form>
          <Link href="/profile" aria-label="Your profile" className="ml-1">
            <Avatar name={name} dark className="size-9 text-[12px]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
