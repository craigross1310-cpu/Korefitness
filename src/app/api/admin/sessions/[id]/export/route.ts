import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { formatDayLong, formatTime, londonDateKey } from "@/lib/format";

const csv = (v: unknown) => {
  const s = String(v ?? "");
  // Neutralise spreadsheet formulas and quote everything.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** Attendance list for one class as CSV (admins only — enforced by RLS too). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [{ data: s }, { data: rows }] = await Promise.all([
    supabase.from("class_sessions").select("starts_at, title, classes(name)").eq("id", id).maybeSingle(),
    supabase.from("bookings").select("status, source, booked_at, profiles(full_name, email, phone, emergency_contact_name, emergency_contact_phone)").eq("session_id", id).neq("status", "cancelled").order("booked_at"),
  ]);
  if (!s) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const name = s.title ?? (s.classes as { name: string } | null)?.name ?? "Class";
  const lines = [
    [`${name} — ${formatDayLong(s.starts_at)} ${formatTime(s.starts_at)}`].map(csv).join(","),
    ["Name", "Email", "Phone", "Emergency contact", "Emergency phone", "Status", "Booked via", "Attended"].map(csv).join(","),
    ...(rows ?? []).map((r) => {
      const p = r.profiles as { full_name: string; email: string; phone: string | null; emergency_contact_name: string | null; emergency_contact_phone: string | null };
      return [p.full_name, p.email, p.phone, p.emergency_contact_name, p.emergency_contact_phone, r.status, r.source, r.status === "attended" ? "Yes" : r.status === "no_show" ? "No" : ""].map(csv).join(",");
    }),
  ];
  const filename = `kore-${londonDateKey(s.starts_at)}-${formatTime(s.starts_at).replace(":", "")}.csv`;
  return new NextResponse("﻿" + lines.join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}"`, "Cache-Control": "no-store" },
  });
}
