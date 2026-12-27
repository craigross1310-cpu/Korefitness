"use server";

import { after } from "next/server";
import { z } from "zod";
import { isSignedInAdmin } from "@/lib/auth";
import { GENERIC_ERROR, SLOT_TAKEN, type ActionResult, type SubmitResult } from "@/lib/backend/types";
import { isDemo } from "@/lib/config";
import { addDays, formatDate, today } from "@/lib/dates";
import { notifyOwner } from "@/lib/notify";
import { bookingStatuses, enquiryStatuses, journeyTypes, labelFor } from "@/lib/options";
import { snake, toAdminData, toHours, type Row } from "@/lib/supabase/map";
import { supabaseServer } from "@/lib/supabase/server";
import type { AdminData, Availability, DayHours, HolidayInput, MessageInput, TransferInput, Window } from "@/lib/types";
import { holidaySchema, messageSchema, transferSchema } from "@/lib/validation";

/* Live mode only. Everything is validated again here, then again by the database. */

const fail = (message = ""): { ok: false; error: string } => {
  if (message.includes("slot_taken")) return { ok: false, error: SLOT_TAKEN };
  if (message.includes("too_many_requests"))
    return { ok: false, error: "You’ve sent several requests in the last hour. Please try again a little later." };
  if (message) console.error("Database error:", message);
  return { ok: false, error: GENERIC_ERROR };
};
const invalid = (error: z.ZodError) => ({ ok: false as const, error: error.issues[0]?.message ?? GENERIC_ERROR });

export async function getAvailability(): Promise<Availability> {
  if (isDemo) throw new Error("Not available in demo mode");
  const db = await supabaseServer();
  const [busy, hours] = await Promise.all([db.rpc("vehicle_busy"), db.from("availability_hours").select()]);
  if (busy.error || hours.error) throw new Error("Could not load availability");
  return {
    hours: hours.data.map(toHours),
    busy: (busy.data as Row[]).map((r) => ({ date: r.on_date, from: r.from_minutes, to: r.to_minutes })),
  };
}

export async function submitEnquiry(input: HolidayInput): Promise<SubmitResult> {
  if (isDemo) return fail();
  const parsed = holidaySchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  const { data, error } = await (await supabaseServer()).rpc("submit_holiday_enquiry", { p: snake(v) });
  if (error) return fail(error.message);
  after(() =>
    notifyOwner(`New holiday enquiry ${data}`, [
      `${v.fullName}, ${v.phone}, ${v.email}`,
      `${v.destinations.join(", ") || "Open to suggestions"}: ${formatDate(v.departDate)} to ${formatDate(v.returnDate)}`,
    ]),
  );
  return { ok: true, reference: data };
}

export async function submitBooking(input: TransferInput): Promise<SubmitResult> {
  if (isDemo) return fail();
  const parsed = transferSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { date, time, ...v } = parsed.data;
  const { data, error } = await (
    await supabaseServer()
  ).rpc("submit_transfer_booking", { p: { ...snake(v), travel_date: date, pickup_time: time } });
  if (error) return fail(error.message);
  after(() =>
    notifyOwner(`New transfer request ${data}`, [
      `${v.fullName}, ${v.phone}, ${v.email}`,
      `${labelFor(journeyTypes, v.journeyType)}: ${v.pickup} to ${v.destination}`,
      `${formatDate(date)} at ${time}, ${v.passengers} passengers`,
    ]),
  );
  return { ok: true, reference: data };
}

export async function submitMessage(input: MessageInput): Promise<ActionResult> {
  if (isDemo) return fail();
  const parsed = messageSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { error } = await (await supabaseServer()).rpc("submit_contact_message", { p: snake(parsed.data) });
  if (error) return fail(error.message);
  after(() => notifyOwner(`New message from ${parsed.data.fullName}`, [parsed.data.topic, parsed.data.message]));
  return { ok: true };
}

/* ------------------------------------------------------------- dashboard -- */

async function adminDb() {
  if (isDemo || !(await isSignedInAdmin())) throw new Error("Not signed in");
  return supabaseServer();
}

export async function loadAdmin(): Promise<AdminData> {
  const db = await adminDb();
  const newest = { ascending: false };
  const [e, b, m, x, h] = await Promise.all([
    db.from("holiday_enquiries").select("*, customers(email), internal_notes(*)").order("created_at", newest).limit(500),
    db.from("transfer_bookings").select("*, customers(email), internal_notes(*)").order("created_at", newest).limit(500),
    db.from("contact_messages").select("*, customers(email)").order("created_at", newest).limit(200),
    db.from("availability_blocks").select().gte("on_date", addDays(today(), -62)).order("on_date"),
    db.from("availability_hours").select().order("weekday"),
  ]);
  if (e.error || b.error || m.error || x.error || h.error) throw new Error("Could not load the dashboard");
  return toAdminData(e.data, b.data, m.data, x.data, h.data);
}

const id = z.uuid();
const range = z.object({
  date: z.iso.date(),
  from: z.number().int().min(0).max(1440),
  to: z.number().int().min(0).max(1440),
});
const oneOf = (o: readonly { value: string }[], v: string) => o.some((x) => x.value === v);

export async function setEnquiryStatus(enquiryId: string, status: string): Promise<ActionResult> {
  if (!id.safeParse(enquiryId).success || !oneOf(enquiryStatuses, status)) return fail();
  const db = await adminDb();
  const { error } = await db.from("holiday_enquiries").update({ status }).eq("id", enquiryId);
  return error ? fail(error.message) : { ok: true };
}

export async function setBookingStatus(bookingId: string, status: string): Promise<ActionResult> {
  if (!id.safeParse(bookingId).success || !oneOf(bookingStatuses, status)) return fail();
  const { error } = await (await adminDb()).rpc("set_booking_status", { p_id: bookingId, p_status: status });
  if (error?.message.includes("slot_taken"))
    return { ok: false, error: "That time has since been taken, so this request can’t be reopened." };
  return error ? fail(error.message) : { ok: true };
}

export async function addNote(kind: "enquiry" | "booking", recordId: string, body: string): Promise<ActionResult> {
  const note = z.string().trim().min(1).max(2000).safeParse(body);
  if (!id.safeParse(recordId).success || !note.success) return fail();
  const db = await adminDb();
  const { error } = await db
    .from("internal_notes")
    .insert({ [kind === "enquiry" ? "enquiry_id" : "booking_id"]: recordId, body: note.data });
  return error ? fail(error.message) : { ok: true };
}

export async function setMessageHandled(messageId: string, handled: boolean): Promise<ActionResult> {
  if (!id.safeParse(messageId).success) return fail();
  const db = await adminDb();
  const { error } = await db.from("contact_messages").update({ handled: Boolean(handled) }).eq("id", messageId);
  return error ? fail(error.message) : { ok: true };
}

export async function blockTime(window: Window, reason: string): Promise<ActionResult> {
  const w = range.safeParse(window);
  if (!w.success) return fail();
  const { error } = await (await adminDb()).rpc("block_time", {
    p_date: w.data.date,
    p_from: w.data.from,
    p_to: w.data.to,
    p_reason: String(reason).slice(0, 120),
  });
  return error ? fail(error.message) : { ok: true };
}

export async function clearTime(window: Window): Promise<ActionResult> {
  const w = range.safeParse(window);
  if (!w.success) return fail();
  const { error } = await (await adminDb()).rpc("clear_time", {
    p_date: w.data.date,
    p_from: w.data.from,
    p_to: w.data.to,
  });
  return error ? fail(error.message) : { ok: true };
}

export async function saveHours(hours: DayHours[]): Promise<ActionResult> {
  const minutes = z.number().int().min(0).max(1440);
  const parsed = z
    .array(z.object({ weekday: z.number().int().min(0).max(6), open: z.boolean(), from: minutes, to: minutes }))
    .max(7)
    .safeParse(hours);
  if (!parsed.success) return fail();
  const db = await adminDb();
  for (const h of parsed.data) {
    const { error } = await db
      .from("availability_hours")
      .update({ is_open: h.open, from_minutes: h.from, to_minutes: h.to })
      .eq("weekday", h.weekday);
    if (error) return fail(error.message);
  }
  return { ok: true };
}
