import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { focusLabel } from "@/lib/format";
import type { Tables } from "@/lib/database.types";

export type GymSettings = Tables<"gym_settings">;
export type Plan = Tables<"membership_plans">;

export const getGymSettings = cache(async (): Promise<GymSettings | null> => {
  const supabase = await createClient();
  const { data } = await supabase.from("gym_settings").select("*").eq("id", 1).maybeSingle();
  return data;
});

/** Plans open to new sign-ups (admins also see hidden ones via RLS, so filter). */
export const getActivePlans = cache(async (): Promise<Plan[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("membership_plans")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  return data ?? [];
});

export type ClassType = Pick<Tables<"classes">, "id" | "name" | "description" | "drop_in_price_pence" | "default_duration_minutes">;

/** Active class types (Large Group, Small Group PT, …). */
export const getClassTypes = cache(async (): Promise<ClassType[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("classes")
    .select("id, name, description, drop_in_price_pence, default_duration_minutes")
    .eq("is_active", true)
    .order("name");
  return data ?? [];
});

export type WeeklySlot = { weekday: number; time: string; endTime: string; classId: string; className: string; capacity: number; focus: string | null };

/** The repeating weekly timetable (current slots only), sorted by day then time. */
export const getWeeklyTimetable = cache(async (): Promise<WeeklySlot[]> => {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from("class_schedules")
    .select("weekday, start_time, duration_minutes, capacity, class_id, effective_from, focus, classes(name)")
    .eq("is_active", true)
    .or(`effective_until.is.null,effective_until.gte.${today}`)
    .lte("effective_from", today)
    .order("weekday")
    .order("start_time");
  const seen = new Set<string>();
  const out: WeeklySlot[] = [];
  for (const s of data ?? []) {
    const key = `${s.weekday}-${s.start_time}`;
    if (seen.has(key)) continue; // a future change to the same slot: show today's version
    seen.add(key);
    const [h, m] = s.start_time.split(":").map(Number);
    const end = h * 60 + m + s.duration_minutes;
    out.push({
      weekday: s.weekday,
      time: s.start_time.slice(0, 5),
      endTime: `${String(Math.floor(end / 60) % 24).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`,
      classId: s.class_id,
      className: (s.classes as { name: string } | null)?.name ?? "Class",
      capacity: s.capacity,
      focus: focusLabel(s.focus, (s.classes as { name: string } | null)?.name),
    });
  }
  return out;
});

export const classNameMap = (types: ClassType[]) => new Map(types.map((c) => [c.id, c.name]));

export function addressLines(s: GymSettings | null) {
  if (!s) return [];
  return [s.address_line1, s.address_line2, [s.city, s.postcode].filter(Boolean).join(" ")].filter(
    (l): l is string => Boolean(l && l.trim()),
  );
}

export function whatsappLink(number: string | null | undefined, text = "Hi KORE!") {
  if (!number) return null;
  const digits = number.replace(/[^\d]/g, "").replace(/^0/, "44");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}

export function mapsLink(s: GymSettings | null) {
  if (!s) return null;
  if (s.google_maps_url) return s.google_maps_url;
  const lines = addressLines(s);
  if (!lines.length) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lines.join(", "))}`;
}
