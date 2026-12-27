import * as actions from "@/app/actions/data";
import { GENERIC_ERROR, type Backend } from "./types";

/** Turns a dropped connection into a message instead of an unhandled error. */
const safe =
  <A extends unknown[], R extends { ok: boolean }>(fn: (...args: A) => Promise<R>) =>
  async (...args: A): Promise<R | { ok: false; error: string }> => {
    try {
      return await fn(...args);
    } catch {
      return { ok: false, error: GENERIC_ERROR };
    }
  };

/** Live mode: every call is a server action that talks to Supabase. */
export const liveBackend: Backend = {
  getAvailability: actions.getAvailability,
  loadAdmin: actions.loadAdmin,
  submitEnquiry: safe(actions.submitEnquiry),
  submitBooking: safe(actions.submitBooking),
  submitMessage: safe(actions.submitMessage),
  setEnquiryStatus: safe(actions.setEnquiryStatus),
  setBookingStatus: safe(actions.setBookingStatus),
  addNote: safe(actions.addNote),
  setMessageHandled: safe(actions.setMessageHandled),
  blockTime: safe(actions.blockTime),
  clearTime: safe(actions.clearTime),
  saveHours: safe(actions.saveHours),
};
