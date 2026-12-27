import { bookingWindows, busyWindows, clearRange, isWindowFree, overlaps } from "../availability";
import { today } from "../dates";
import { seed } from "../demo/seed";
import { bookingTransitions, holdingStatuses } from "../options";
import type { AdminData, Booking } from "../types";
import { GENERIC_ERROR, SLOT_TAKEN, type ActionResult, type Backend } from "./types";

const KEY = "jm-travel-demo-v1";
type Stored = AdminData & { seededOn: string };

let memory: Stored | null = null; // used when the browser blocks storage

const uid = () => crypto.randomUUID();
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const reference = (prefix: string) =>
  `${prefix}-${Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => ALPHABET[n % ALPHABET.length]).join("")}`;
const customerId = (email: string) => `c-${email.trim().toLowerCase()}`;

/** Fresh sample data around today, keeping anything the viewer added themselves. */
export function reseed(day: string, previous?: AdminData): Stored {
  const fresh = seed(day);
  if (!previous) return { ...fresh, seededOn: day };
  const own = previous.bookings.filter((b) => !b.isSample);
  const ownWindows = own.filter((b) => holdingStatuses.includes(b.status)).flatMap(bookingWindows);
  return {
    seededOn: day,
    hours: previous.hours,
    enquiries: [...previous.enquiries.filter((e) => !e.isSample), ...fresh.enquiries],
    messages: [...previous.messages.filter((m) => !m.isSample), ...fresh.messages],
    bookings: [
      ...own,
      ...fresh.bookings.filter((b) => !bookingWindows(b).some((w) => ownWindows.some((o) => overlaps(o, w)))),
    ],
    blocks: [...previous.blocks.filter((b) => !b.id.startsWith("sample")), ...fresh.blocks],
  };
}

function read(): Stored {
  let stored = memory;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) stored = JSON.parse(raw) as Stored;
  } catch {
    // Storage blocked or unreadable: carry on in memory.
  }
  if (stored?.seededOn === today()) return stored;
  const next = reseed(today(), stored ?? undefined);
  write(next);
  return next;
}

function write(data: Stored) {
  memory = data;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Kept in memory instead.
  }
}

/** Applies a change to the stored data; return an error string to abandon it. */
async function change(fn: (data: Stored) => string | void): Promise<ActionResult> {
  try {
    const data = structuredClone(read());
    const error = fn(data);
    if (error) return { ok: false, error };
    write(data);
    return { ok: true };
  } catch {
    return { ok: false, error: GENERIC_ERROR };
  }
}

const clashes = (data: AdminData, booking: Booking) => {
  const busy = busyWindows(
    data.bookings.filter((b) => b.id !== booking.id),
    data.blocks,
  );
  return bookingWindows(booking).some((w) => !isWindowFree(w, busy));
};

export const demoBackend: Backend = {
  async getAvailability() {
    const { hours, bookings, blocks } = read();
    return { hours, busy: busyWindows(bookings, blocks) };
  },

  async submitEnquiry({ consent: _consent, ...input }) {
    const ref = reference("HL");
    const result = await change((d) => {
      d.enquiries.unshift({
        ...input,
        id: uid(),
        reference: ref,
        createdAt: new Date().toISOString(),
        customerId: customerId(input.email),
        status: "new",
        notes: [],
        isSample: false,
      });
    });
    return result.ok ? { ok: true, reference: ref } : result;
  },

  async submitBooking({ consent: _consent, ...input }) {
    const ref = reference("TR");
    const result = await change((d) => {
      const booking: Booking = {
        ...input,
        id: uid(),
        reference: ref,
        createdAt: new Date().toISOString(),
        customerId: customerId(input.email),
        status: "requested",
        notes: [],
        isSample: false,
      };
      if (clashes(d, booking)) return SLOT_TAKEN;
      d.bookings.unshift(booking);
    });
    return result.ok ? { ok: true, reference: ref } : result;
  },

  submitMessage: ({ consent: _consent, ...input }) =>
    change((d) => {
      d.messages.unshift({
        ...input,
        id: uid(),
        createdAt: new Date().toISOString(),
        customerId: customerId(input.email),
        handled: false,
        isSample: false,
      });
    }),

  async loadAdmin() {
    const { seededOn: _seededOn, ...data } = read();
    return data;
  },

  setEnquiryStatus: (id, status) =>
    change((d) => {
      const enquiry = d.enquiries.find((e) => e.id === id);
      if (!enquiry) return GENERIC_ERROR;
      enquiry.status = status;
    }),

  setBookingStatus: (id, status) =>
    change((d) => {
      const booking = d.bookings.find((b) => b.id === id);
      if (!booking || !bookingTransitions[booking.status].includes(status)) return GENERIC_ERROR;
      if (!holdingStatuses.includes(booking.status) && clashes(d, booking))
        return "That time has since been taken, so this request can’t be reopened.";
      booking.status = status;
    }),

  addNote: (kind, id, body) =>
    change((d) => {
      const record = (kind === "enquiry" ? d.enquiries : d.bookings).find((r) => r.id === id);
      if (!record) return GENERIC_ERROR;
      record.notes.unshift({ id: uid(), body, createdAt: new Date().toISOString() });
    }),

  setMessageHandled: (id, handled) =>
    change((d) => {
      const message = d.messages.find((m) => m.id === id);
      if (!message) return GENERIC_ERROR;
      message.handled = handled;
    }),

  blockTime: (window, reason) =>
    change((d) => {
      d.blocks = [...clearRange(d.blocks, window, uid), { ...window, id: uid(), reason }];
    }),

  clearTime: (window) =>
    change((d) => {
      d.blocks = clearRange(d.blocks, window, uid);
    }),

  saveHours: (hours) =>
    change((d) => {
      d.hours = hours;
    }),
};

/** Puts the demo back to its starting point. */
export function resetDemo() {
  write(reseed(today()));
}
export const DEMO_STORAGE_KEY = KEY;
