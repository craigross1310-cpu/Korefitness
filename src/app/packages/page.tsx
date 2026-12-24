import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { KoreLogo } from "@/components/brand/logo";
import { getTier, type Tier, TIER_INFO } from "@/lib/tier";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Packages", robots: { index: false } };

const DETAIL: Record<Tier, { headline: string; groups: { title: string; items: string[] }[] }> = {
  minimum: {
    headline: "Everything KORE needs to run classes and take memberships online.",
    groups: [
      { title: "For members", items: ["Mobile app-style booking", "Live spaces — “8 / 16 remaining”", "Book, cancel & waiting list", "Plan rules (Mon/Wed/Fri etc.)", "Join & pay by card (Stripe)", "Update card, invoices, cancel", "Booking & payment emails"] },
      { title: "For the owner", items: ["Edit timetable, times & capacity", "Cancel classes — members told", "Class rosters & attendance", "Add, pause & manage members", "Memberships & safe price changes", "Payments & failed payments", "Contact details & booking rules"] },
    ],
  },
  pro: {
    headline: "Keeps members motivated between classes — and gives coaching a home.",
    groups: [
      { title: "Everything in Minimum, plus", items: ["Member goals with progress bars", "Weekly check-in: steps, protein, water, sessions, weight", "Goal progress logged each week", "Coach replies by email", "Goal-achieved celebrations", "Owner check-in inbox", "Goals & check-ins on each member"] },
    ],
  },
  premium: {
    headline: "See how the business is doing — and who might leave before they do.",
    groups: [
      { title: "Everything in Pro, plus", items: ["Revenue & member growth trends", "Churn rate & average membership length", "Busiest and quietest class slots", "Churn-risk score for every member", "Plain-English reasons (“No class in 16 days”)", "Revenue at risk", "At-risk alerts on the dashboard"] },
    ],
  },
};

const ORDER: Tier[] = ["minimum", "pro", "premium"];

export default function PackagesPage() {
  const current = getTier();
  const links: Record<Tier, string | undefined> = {
    minimum: process.env.DEMO_URL_MINIMUM,
    pro: process.env.DEMO_URL_PRO,
    premium: process.env.DEMO_URL_PREMIUM,
  };
  return (
    <div className="min-h-dvh bg-paper">
      <header className="bg-charcoal text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2 text-sm text-white/65 hover:text-white"><ArrowLeft className="size-4" /> Back</Link>
          <KoreLogo className="h-4 text-white" />
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-8 sm:px-8">
          <p className="eyebrow text-white/50">KORE Fitness platform</p>
          <h1 className="mt-3 font-display text-4xl font-semibold uppercase sm:text-5xl">Three packages</h1>
          <p className="mt-3 max-w-xl text-white/65">Each builds on the last. Open any demo to try it with sample data — sign in with one tap as the owner or a member.</p>
        </div>
      </header>
      <main className="mx-auto grid max-w-6xl gap-5 px-5 py-10 sm:px-8 lg:grid-cols-3">
        {ORDER.map((t) => {
          const info = TIER_INFO[t];
          const here = t === current;
          const href = here ? "/login" : links[t];
          return (
            <article key={t} className={cn("flex flex-col rounded-3xl p-6 ring-1 sm:p-7", t === "premium" ? "bg-charcoal text-white ring-charcoal" : "bg-white ring-line shadow-soft")}>
              <div className="flex items-center justify-between">
                <p className={cn("eyebrow", t === "premium" && "text-white/50")}>Package {ORDER.indexOf(t) + 1}</p>
                {here && <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", t === "premium" ? "bg-white text-ink" : "bg-ink text-white")}>You’re viewing this</span>}
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold uppercase">{info.name}</h2>
              <p className={cn("mt-2 text-[15px]", t === "premium" ? "text-white/70" : "text-graphite")}>{DETAIL[t].headline}</p>
              <div className="mt-6 flex-1 space-y-5">
                {DETAIL[t].groups.map((g) => (
                  <div key={g.title}>
                    <p className={cn("text-[12px] font-semibold uppercase tracking-[0.14em]", t === "premium" ? "text-white/50" : "text-mute")}>{g.title}</p>
                    <ul className="mt-2.5 space-y-2">
                      {g.items.map((i) => (
                        <li key={i} className="flex gap-2.5 text-[14px]">
                          <Check className={cn("mt-0.5 size-4 shrink-0", t === "premium" ? "text-white" : "text-ink")} /> {i}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {href ? (
                <a href={href} className={cn("mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold transition", t === "premium" ? "bg-white text-ink hover:bg-bone" : "bg-ink text-white hover:bg-charcoal")}>
                  {here ? "Try this demo" : `Open ${info.name} demo`} <ArrowUpRight className="size-4" />
                </a>
              ) : null}
            </article>
          );
        })}
      </main>
    </div>
  );
}
