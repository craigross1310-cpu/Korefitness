"use client";

import clsx from "clsx";
import { CalendarDays, Car, ExternalLink, LayoutDashboard, LogOut, MessageSquare, Palmtree, RotateCcw, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { signOut } from "@/app/actions/auth";
import { resetDemo } from "@/lib/backend/demo";
import { isDemo } from "@/lib/config";
import { Logo } from "../site/logo";
import { AdminProvider, useAdmin } from "./data";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Holidays", icon: Palmtree },
  { href: "/admin/transfers", label: "Transfers", icon: Car },
  { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/customers", label: "Customers", icon: Users },
];

function DemoBar() {
  const { refresh } = useAdmin();
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-md bg-gold-soft/70 px-4 py-2 text-[0.9375rem] text-navy-900">
      <p><strong className="font-semibold">Demo data.</strong> Records tagged “Sample” are invented. Anything you add stays in this browser.</p>
      <button type="button" onClick={() => { if (confirm("Reset the demo? This removes everything you’ve added and restores the sample data.")) { resetDemo(); void refresh(); } }}
        className="inline-flex min-h-9 items-center gap-1.5 font-semibold underline-offset-4 hover:underline"><RotateCcw aria-hidden className="size-4" /> Reset demo</button>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const isCurrent = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));
  const quiet = "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-white/75 hover:bg-white/8 hover:text-white";
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="on-dark sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-navy-900 p-4 text-white lg:flex">
        <Link href="/admin" className="px-2 py-3" aria-label="Dashboard home"><Logo /></Link>
        <nav aria-label="Dashboard" className="mt-7 grid gap-1">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}
              className={clsx("flex min-h-11 items-center gap-3 rounded-md px-3 font-medium", isCurrent(href) ? "bg-white/12 text-white" : "text-white/75 hover:bg-white/8 hover:text-white")}>
              <Icon aria-hidden className={clsx("size-5", isCurrent(href) && "text-gold")} strokeWidth={1.75} /> {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto grid gap-1 pt-8">
          <Link href="/" className={quiet}><ExternalLink aria-hidden className="size-5" strokeWidth={1.75} /> View website</Link>
          <form action={signOut}><button className={quiet}><LogOut aria-hidden className="size-5" strokeWidth={1.75} /> Sign out</button></form>
        </div>
      </aside>

      <header className="on-dark flex h-16 items-center justify-between bg-navy-900 px-4 text-white lg:hidden">
        <Link href="/admin" aria-label="Dashboard home"><Logo /></Link>
        <div className="flex">
          <Link href="/" aria-label="View website" className="grid size-11 place-items-center"><ExternalLink className="size-5" /></Link>
          <form action={signOut}><button aria-label="Sign out" className="grid size-11 place-items-center"><LogOut className="size-5" /></button></form>
        </div>
      </header>

      <main id="main" className="min-w-0 px-4 pb-28 pt-6 sm:px-8 lg:pb-14 lg:pt-8">
        <div className="mx-auto max-w-[76rem]">
          <AdminProvider>
            {isDemo && <DemoBar />}
            {children}
          </AdminProvider>
        </div>
      </main>

      <nav aria-label="Dashboard, mobile" className="on-dark fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-white/10 bg-navy-900 pb-[env(safe-area-inset-bottom)] text-white lg:hidden">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined} className={clsx("flex min-h-15 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium", isCurrent(href) ? "text-gold" : "text-white/75")}>
            <Icon aria-hidden className="size-5" strokeWidth={1.75} /> {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
