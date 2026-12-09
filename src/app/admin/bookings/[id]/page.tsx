import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatDayLong, formatTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { CapacityBar } from "@/components/ui/progress";
import { Notice } from "@/components/ui/notice";
import { RosterRow, AddMemberToClass, WaitlistRow } from "./roster";

export const metadata: Metadata = { title: "Class bookings" };

export default async function SessionBookingsPage({ params }: PageProps<"/admin/bookings/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: s }, { data: bookings }, { data: waitlist }] = await Promise.all([
    supabase.from("class_sessions").select("*, classes(name)").eq("id", id).maybeSingle(),
    supabase.from("bookings").select("id, status, source, booked_at, cancelled_at, cancelled_by, user_id, profiles(full_name, email, phone)").eq("session_id", id).order("booked_at"),
    supabase.from("waitlist_entries").select("id, created_at, status, user_id, profiles(full_name, email)").eq("session_id", id).eq("status", "waiting").order("created_at"),
  ]);
  if (!s) notFound();

  const live = (bookings ?? []).filter((b) => b.status !== "cancelled");
  const cancelled = (bookings ?? []).filter((b) => b.status === "cancelled");
  const started = new Date(s.starts_at) <= new Date();
  const name = s.title ?? (s.classes as { name: string } | null)?.name ?? "Class";

  return (
    <div className="space-y-6">
      <Link href="/admin/bookings" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-mute hover:text-ink"><ArrowLeft className="size-4" /> All bookings</Link>

      <section className="rounded-3xl bg-charcoal p-6 text-white sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-white/50">{formatDayLong(s.starts_at)}</p>
            <h1 className="mt-2 font-display text-3xl font-semibold uppercase">{formatTime(s.starts_at)} · {name}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {s.status === "cancelled" && <Badge tone="bad">Cancelled</Badge>}
              {s.is_one_off && <Badge tone="outline">One-off</Badge>}
            </div>
          </div>
          <div className="min-w-56">
            <p className="tabular font-display text-4xl font-semibold">{s.booked_count}<span className="text-white/40">/{s.capacity}</span></p>
            <p className="text-[13px] text-white/55">{Math.max(s.capacity - s.booked_count, 0)} spaces free · {s.waitlist_count} waiting</p>
            <CapacityBar booked={s.booked_count} capacity={s.capacity} className="mt-3 bg-white/10 [&>div]:bg-white" />
          </div>
        </div>
      </section>

      {s.status === "cancelled" && <Notice tone="warn">This class was cancelled{s.cancellation_reason ? ` — ${s.cancellation_reason}` : ""}.</Notice>}

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader
            title={`Booked members · ${live.length}`}
            description={started ? "Mark who attended." : "Members booked into this class."}
            action={<a href={`/api/admin/sessions/${s.id}/export`} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium ring-1 ring-line transition hover:bg-paper"><Download className="size-3.5" /> Export CSV</a>}
          />
          <CardBody className="pt-3">
            {live.length ? (
              <ul className="divide-y divide-line">
                {live.map((b) => {
                  const p = b.profiles as { full_name: string; email: string; phone: string | null };
                  return <RosterRow key={b.id} booking={{ id: b.id, status: b.status, source: b.source, userId: b.user_id, name: p.full_name || p.email, email: p.email, phone: p.phone }} started={started} cancelled={s.status === "cancelled"} />;
                })}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-mute">Nobody booked yet.</p>
            )}
          </CardBody>
        </Card>

        <div className="space-y-6">
          {s.status !== "cancelled" && !started && (
            <Card>
              <CardHeader title="Add a member" description="Book someone in on their behalf." />
              <CardBody><AddMemberToClass sessionId={s.id} /></CardBody>
            </Card>
          )}
          <Card>
            <CardHeader title={`Waiting list · ${waitlist?.length ?? 0}`} description="In the order they joined." />
            <CardBody className="pt-3">
              {waitlist?.length ? (
                <ol className="divide-y divide-line">
                  {waitlist.map((w, i) => {
                    const p = w.profiles as { full_name: string; email: string };
                    return <WaitlistRow key={w.id} entry={{ id: w.id, position: i + 1, name: p.full_name || p.email, joined: formatDateTime(w.created_at) }} full={s.booked_count >= s.capacity} />;
                  })}
                </ol>
              ) : (
                <p className="py-4 text-sm text-mute">No one waiting.</p>
              )}
            </CardBody>
          </Card>
          {cancelled.length > 0 && (
            <Card>
              <CardHeader title={`Cancelled · ${cancelled.length}`} />
              <CardBody className="pt-3">
                <ul className="space-y-2 text-[13px]">
                  {cancelled.map((b) => {
                    const p = b.profiles as { full_name: string; email: string };
                    return (
                      <li key={b.id} className="flex justify-between gap-3">
                        <Link href={`/admin/members/${b.user_id}`} className="truncate hover:underline">{p.full_name || p.email}</Link>
                        <span className="shrink-0 text-mute">{b.cancelled_by === "admin" ? "Removed" : b.cancelled_by === "system" ? "Class cancelled" : "Self-cancelled"}</span>
                      </li>
                    );
                  })}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
