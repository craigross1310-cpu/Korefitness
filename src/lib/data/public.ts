import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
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
