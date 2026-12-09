"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, CalendarRange, ClipboardList, CreditCard, Gem, LogOut, Menu, MessageSquareText, Settings, Smartphone, TrendingUp, Users, X } from "lucide-react";
import { KoreLogo } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/cn";

export type AdminFeatures = { goals: boolean; insights: boolean; checkInsWaiting?: number };

type Item = { href: string; label: string; icon: typeof BarChart3; exact?: boolean; badge?: number };

function adminNav(f: AdminFeatures): Item[] {
  return [
    { href: "/admin", label: "Overview", icon: BarChart3, exact: true },
    ...(f.insights ? [{ href: "/admin/insights", label: "Insights", icon: TrendingUp }] : []),
    { href: "/admin/schedule", label: "Schedule", icon: CalendarRange },
    { href: "/admin/bookings", label: "Bookings", icon: ClipboardList },
    { href: "/admin/members", label: "Members", icon: Users },
    ...(f.goals ? [{ href: "/admin/check-ins", label: "Check-ins", icon: MessageSquareText, badge: f.checkInsWaiting }] : []),
    { href: "/admin/memberships", label: "Memberships", icon: Gem },
    { href: "/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];
}

function NavLinks({ features, onNavigate }: { features: AdminFeatures; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <ul className="space-y-1">
      {adminNav(features).map((item) => {
        const active = item.exact ? path === item.href : path === item.href || path.startsWith(item.href + "/");
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors",
                active ? "bg-white text-ink" : "text-white/60 hover:bg-white/[0.06] hover:text-white",
              )}
            >
              <item.icon className="size-[18px]" strokeWidth={active ? 2 : 1.7} />
              <span className="flex-1">{item.label}</span>
              {item.badge ? (
                <span className={cn("tabular rounded-full px-2 py-0.5 text-[11px] font-semibold", active ? "bg-ink text-white" : "bg-white/15 text-white")}>
                  {item.badge}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Footer({ name, email }: { name: string; email: string }) {
  return (
    <div className="space-y-1 border-t border-white/10 pt-4">
      <Link href="/dashboard" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] text-white/60 transition hover:bg-white/[0.06] hover:text-white">
        <Smartphone className="size-[18px]" strokeWidth={1.7} /> Member app
      </Link>
      <div className="flex items-center gap-3 px-3 pt-3">
        <Avatar name={name} dark className="size-9 text-[12px]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-white">{name}</p>
          <p className="truncate text-[12px] text-white/45">{email}</p>
        </div>
        <form action="/auth/signout" method="post">
          <button aria-label="Sign out" className="grid size-8 place-items-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white">
            <LogOut className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminSidebar({ name, email, features }: { name: string; email: string; features: AdminFeatures }) {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-charcoal px-4 py-6 lg:flex">
      <Link href="/admin" className="mb-1 px-3"><KoreLogo className="h-[18px] text-white" /></Link>
      <p className="mb-8 px-3 text-[11px] uppercase tracking-[0.18em] text-white/35">Owner dashboard</p>
      <nav aria-label="Admin" className="flex-1"><NavLinks features={features} /></nav>
      <Footer name={name} email={email} />
    </aside>
  );
}

export function AdminMobileBar({ name, email, features }: { name: string; email: string; features: AdminFeatures }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  const nav = adminNav(features);
  const current = nav.find((n) => (n.exact ? path === n.href : path === n.href || path.startsWith(n.href + "/"))) ?? nav[0];
  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-charcoal px-4 text-white lg:hidden" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <Link href="/admin"><KoreLogo className="h-4 text-white" /></Link>
        <span className="text-[13px] font-medium text-white/70">{current.label}</span>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-10 place-items-center rounded-full hover:bg-white/10"><Menu className="size-5" /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50 animate-fade-in" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[82%] max-w-xs flex-col bg-charcoal px-4 py-5 animate-fade-in">
            <div className="mb-6 flex items-center justify-between px-3">
              <KoreLogo className="h-4 text-white" />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-9 place-items-center rounded-full text-white hover:bg-white/10"><X className="size-5" /></button>
            </div>
            <nav aria-label="Admin" className="flex-1"><NavLinks features={features} onNavigate={() => setOpen(false)} /></nav>
            <Footer name={name} email={email} />
          </div>
        </div>
      )}
    </>
  );
}
