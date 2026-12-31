import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { addDaysKey, londonDateKey } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { ScheduleManager, type SlotRow, type SessionRow } from "./schedule-manager";

export const metadata: Metadata = { title: "Schedule" };

export default async function SchedulePage({ searchParams }: PageProps<"/admin/schedule">) {
  await requireAdmin();
  const sp = await searchParams;
  const supabase = await createClient();
  await supabase.rpc("ensure_upcoming_sessions");
  const today = londonDateKey();
  const [{ data: classes }, { data: slots }, { data: sessions }] = await Promise.all([
    supabase.from("classes").select("*").order("created_at"),
    supabase.from("class_schedules").select("*, classes(name)").or(`effective_until.is.null,effective_until.gte.${today}`).order("start_time"),
    supabase.from("class_sessions").select("*, classes(name)")
      .gte("session_date", today).lte("session_date", addDaysKey(today, 35)).order("starts_at"),
  ]);

  const slotRows: SlotRow[] = (slots ?? []).map((s) => ({
    id: s.id, classId: s.class_id, className: (s.classes as { name: string } | null)?.name ?? "Class",
    weekday: s.weekday, startTime: s.start_time.slice(0, 5), duration: s.duration_minutes, capacity: s.capacity,
    effectiveFrom: s.effective_from, effectiveUntil: s.effective_until, isActive: s.is_active, focus: s.focus,
  }));
  const sessionRows: SessionRow[] = (sessions ?? []).map((s) => ({
    id: s.id, classId: s.class_id, name: s.title ?? (s.classes as { name: string } | null)?.name ?? "Class", title: s.title,
    startsAt: s.starts_at, endsAt: s.ends_at, dateKey: s.session_date, capacity: s.capacity, booked: s.booked_count,
    waitlist: s.waitlist_count, status: s.status, isOneOff: s.is_one_off, notes: s.notes, scheduleId: s.schedule_id,
    cancellationReason: s.cancellation_reason,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Schedule"
        title="Class timetable"
        description="Change times, days and capacities here — the member timetable updates instantly."
      />
      <ScheduleManager
        classes={(classes ?? []).map((c) => ({ id: c.id, name: c.name, description: c.description, duration: c.default_duration_minutes, dropInPence: c.drop_in_price_pence }))}
        slots={slotRows}
        sessions={sessionRows}
        todayKey={today}
        initialView={sp.view === "list" ? "list" : "week"}
      />
    </div>
  );
}
