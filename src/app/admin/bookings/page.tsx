import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { addDaysKey, formatDate, formatTime, isoWeekdayOfKey, londonDateKey, weekdayName } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { CapacityBar } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Bookings" };

export default async function BookingsAdminPage({ searchParams }: PageProps<"/admin/bookings">) {
  await requireAdmin();
  const sp = await searchParams;
  const range = sp.range === "past" ? "past" : "upcoming";
  const today = londonDateKey();
  const supabase = await createClient();
  let q = supabase.from("class_sessions").select("id, starts_at, session_date, capacity, booked_count, waitlist_count, status, title, is_one_off, classes(name)");
  q = range === "upcoming"
    ? q.gte("session_date", today).lte("session_date", addDaysKey(today, 14)).order("starts_at")
    : q.lt("starts_at", new Date().toISOString()).gte("session_date", addDaysKey(today, -21)).order("starts_at", { ascending: false });
  const { data: sessions } = await q;

  const groups = new Map<string, NonNullable<typeof sessions>>();
  for (const s of sessions ?? []) groups.set(s.session_date, [...(groups.get(s.session_date) ?? []), s]);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Bookings" title="Class bookings" description="Who's coming to each class. Open a class to add or remove members, manage the waiting list, take attendance or export the list." />
      <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-line">
        {(["upcoming", "past"] as const).map((r) => (
          <Link key={r} href={`/admin/bookings?range=${r}`} className={cn("rounded-full px-4 py-2 text-[13px] font-medium transition", range === r ? "bg-ink text-white" : "text-mute hover:text-ink")}>
            {r === "upcoming" ? "Next 2 weeks" : "Last 3 weeks"}
          </Link>
        ))}
      </div>
      {groups.size === 0 && <EmptyState title="No classes in this period" />}
      {[...groups.entries()].map(([key, list]) => (
        <section key={key}>
          <h2 className="eyebrow mb-2">{weekdayName(isoWeekdayOfKey(key))} · {formatDate(`${key}T12:00:00Z`)}{key === today && " · Today"}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
            {list.map((s) => {
              const full = s.booked_count >= s.capacity;
              return (
                <li key={s.id}>
                  <Link href={`/admin/bookings/${s.id}`} className="flex items-center gap-4 p-4 transition hover:bg-paper">
                    <p className={cn("tabular w-14 shrink-0 font-display text-[17px] font-semibold", s.status === "cancelled" && "text-mute line-through")}>{formatTime(s.starts_at)}</p>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-[14px] font-medium">{s.title ?? (s.classes as { name: string } | null)?.name}</p>
                        {s.status === "cancelled" && <Badge tone="bad">Cancelled</Badge>}
                        {full && s.status !== "cancelled" && <Badge tone="dark">Full</Badge>}
                        {s.waitlist_count > 0 && <Badge tone="warn">{s.waitlist_count} waiting</Badge>}
                      </div>
                      <CapacityBar booked={s.booked_count} capacity={s.capacity} className="mt-2 max-w-56" />
                    </div>
                    <div className="text-right">
                      <p className="tabular text-[15px] font-semibold">{s.booked_count}<span className="text-mute">/{s.capacity}</span></p>
                      <p className="text-[12px] text-mute">{Math.max(s.capacity - s.booked_count, 0)} free</p>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-ash" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
