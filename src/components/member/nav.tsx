"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CreditCard, Home, Ticket, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";

export const MEMBER_NAV = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/classes", label: "Classes", icon: CalendarDays },
  { href: "/membership", label: "Membership", icon: CreditCard },
  { href: "/bookings", label: "My Bookings", short: "Bookings", icon: Ticket },
  { href: "/profile", label: "Profile", icon: UserRound },
] as const;

const isActive = (path: string, href: string) => path === href || path.startsWith(href + "/");

export function DesktopNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10 md:flex">
      {MEMBER_NAV.map((item) => {
        const active = isActive(path, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-[13px] font-medium transition-colors",
              active ? "bg-white text-ink" : "text-white/65 hover:text-white",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-white/90 backdrop-blur-xl md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 px-2">
        {MEMBER_NAV.map((item) => {
          const active = isActive(path, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="group flex flex-col items-center gap-1 pb-2 pt-2.5"
              >
                <span
                  className={cn(
                    "grid h-8 w-12 place-items-center rounded-full transition-all duration-300",
                    active ? "bg-ink text-white" : "text-mute group-active:scale-90",
                  )}
                >
                  <Icon className="size-[19px]" strokeWidth={active ? 2 : 1.7} />
                </span>
                <span className={cn("text-[10.5px] font-medium tracking-wide", active ? "text-ink" : "text-mute")}>
                  {"short" in item ? item.short : item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
