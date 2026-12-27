import type { BookingStatus, EnquiryStatus } from "../options";
import type { AdminData, Availability, DayHours, HolidayInput, MessageInput, TransferInput, Window } from "../types";

export type SubmitResult = { ok: true; reference: string } | { ok: false; error: string };
export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * The one contract between the screens and wherever data is kept. Demo mode
 * (browser storage) and live mode (Supabase) both implement it, so no screen
 * knows or cares which is running.
 */
export interface Backend {
  getAvailability(): Promise<Availability>;
  submitEnquiry(input: HolidayInput): Promise<SubmitResult>;
  submitBooking(input: TransferInput): Promise<SubmitResult>;
  submitMessage(input: MessageInput): Promise<ActionResult>;

  loadAdmin(): Promise<AdminData>;
  setEnquiryStatus(id: string, status: EnquiryStatus): Promise<ActionResult>;
  setBookingStatus(id: string, status: BookingStatus): Promise<ActionResult>;
  addNote(kind: "enquiry" | "booking", id: string, body: string): Promise<ActionResult>;
  setMessageHandled(id: string, handled: boolean): Promise<ActionResult>;
  blockTime(window: Window, reason: string): Promise<ActionResult>;
  clearTime(window: Window): Promise<ActionResult>;
  saveHours(hours: DayHours[]): Promise<ActionResult>;
}

export const SLOT_TAKEN = "Sorry, that time has just been taken. Please choose another.";
export const GENERIC_ERROR = "Something went wrong and nothing was saved. Please try again.";
