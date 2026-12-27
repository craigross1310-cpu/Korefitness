import { bookingWindows } from "./availability";
import { addDays, toTime } from "./dates";
import { journeyTypes, labelFor } from "./options";
import type { Booking } from "./types";

const clean = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
const stamp = (date: string, minutes: number) =>
  `${addDays(date, Math.floor(minutes / 1440)).replaceAll("-", "")}T${toTime(minutes % 1440).replace(":", "")}00`;

/** Calendar lines are limited to 75 bytes and continue with a leading space. */
function fold(line: string): string {
  const out: string[] = [];
  let current = "";
  let size = 0;
  for (const ch of line) {
    const bytes = new TextEncoder().encode(ch).length;
    if (size + bytes > 73) {
      out.push(current);
      current = " ";
      size = 1;
    }
    current += ch;
    size += bytes;
  }
  return [...out, current].join("\r\n");
}

/** A calendar file for one booking, which Google, Apple and Outlook calendars can all import. */
export function bookingIcs(b: Booking, now = new Date()): string {
  const made = `${now.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`;
  const events = bookingWindows(b).flatMap((w, i) => {
    const [from, to] = i === 0 ? [b.pickup, b.destination] : [b.destination, b.pickup];
    const flight = i === 0 ? b.flightNumber : b.returnFlightNumber;
    return [
      "BEGIN:VEVENT",
      `UID:${b.id}-${i}@jordan-mccue-travel`,
      `DTSTAMP:${made}`,
      `DTSTART;TZID=Europe/London:${stamp(w.date, w.from)}`,
      `DTEND;TZID=Europe/London:${stamp(w.date, w.to)}`,
      `SUMMARY:${clean(`${b.fullName}: ${from} to ${to}`)}`,
      `LOCATION:${clean(from)}`,
      `DESCRIPTION:${clean([`${labelFor(journeyTypes, b.journeyType)} ${b.reference}`, `${b.passengers} passengers`, flight && `Flight ${flight}`, b.phone, b.requirements].filter(Boolean).join("\n"))}`,
      `STATUS:${b.status === "requested" ? "TENTATIVE" : "CONFIRMED"}`,
      "END:VEVENT",
    ];
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jordan McCue Travel//Bookings//EN", ...events, "END:VCALENDAR", ""].map(fold).join("\r\n");
}
