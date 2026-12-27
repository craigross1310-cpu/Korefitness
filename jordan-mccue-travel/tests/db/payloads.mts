// Sends the app's own payloads through the real database functions, then reads
// the rows back through the app's own mapping. Catches any drift between the two.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { snake, toBooking, toEnquiry } from "../../src/lib/supabase/map.ts";

const [host, port] = process.argv.slice(2);
const sql = (q: string) =>
  execFileSync("psql", ["-h", host, "-p", port, "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-qtA", "-c", q], { encoding: "utf8" }).trim();
const json = (v: unknown) => `$json$${JSON.stringify(v)}$json$::jsonb`;
const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const contact = { fullName: "Round Trip", email: "round@example.com", phone: "07700 900555", consent: true };

const enquiry = {
  ...contact, destinations: ["Crete", "Rhodes"], openToSuggestions: true, departureAirport: "Glasgow Airport (GLA)", departDate: day(60), returnDate: day(70),
  datesFlexible: true, flexibility: "1_week", adults: 2, children: 1, childAges: [6], rooms: 1, preferences: ["Luxury", "Other"], preferenceOther: "Sailing",
  budget: "3000_5000", budgetFlexible: true, requirements: "O'Neill’s \"quiet\" room", anythingElse: "", wantsTransfer: true,
};
const ref = sql(`set role anon; select public.submit_holiday_enquiry(${json(snake(enquiry))})`);
assert.match(ref, /^HL-[A-Z2-9]{6}$/);
const read = (table: string, r: string) => ({
  ...JSON.parse(sql(`select row_to_json(t) from public.${table} t where reference = '${r}'`)), customers: { email: contact.email }, internal_notes: [],
});
const { consent: _c, ...expected } = enquiry;
assert.partialDeepStrictEqual(toEnquiry(read("holiday_enquiries", ref)), { ...expected, status: "new", reference: ref, notes: [] });

const booking = {
  ...contact, journeyType: "return_transfer", occasion: "", pickup: "Largs", destination: "Glasgow Airport (GLA)", date: day(90), time: "10:00", hours: null,
  returnDate: day(97), returnTime: "15:30", passengers: 8, childSeats: 1, luggage: "bulky", flightNumber: "", returnFlightNumber: "EX 1", requirements: "",
};
const { date, time, ...rest } = booking;
const ref2 = sql(`set role anon; select public.submit_transfer_booking(${json({ ...snake(rest), travel_date: date, pickup_time: time })})`);
const { consent: _c2, ...expected2 } = booking;
assert.partialDeepStrictEqual(toBooking(read("transfer_bookings", ref2)), { ...expected2, status: "requested", reference: ref2 });
