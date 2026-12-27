/**
 * Everything Jordan will want to change lives here: name, contact details,
 * links, opening rules. All values are placeholders until the real ones arrive.
 */
export const site = {
  name: "Jordan McCue",
  descriptor: "Travel & Transport",
  fullName: "Jordan McCue Travel & Transport",
  owner: "Jordan",
  phone: { display: "0141 496 0000", href: "tel:+441414960000" }, // Ofcom number reserved for fictional use
  email: "hello@example.com",
  area: "Scotland",
  hours: "Every day, by arrangement",
  social: [
    { name: "Instagram", href: "https://www.instagram.com/" },
    { name: "Facebook", href: "https://www.facebook.com/" },
  ],
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
} as const;

/** Demo mode is on whenever Supabase has not been configured. */
export const isDemo = !(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

/** A 9-seat Tourneo carries the driver plus eight passengers. */
export const MAX_PASSENGERS = 8;

export const bookingRules = {
  /** Minutes between offered pickup times. */
  slotMinutes: 30,
  /** Earliest a customer can book from now. */
  minNoticeHours: 12,
  /** How far ahead the calendar opens. */
  maxDaysAhead: 180,
  /** Time held for a standard transfer, including the drive back and a turnaround. */
  transferMinutes: 150,
  /** Turnaround added after chauffeur hire. */
  chauffeurBufferMinutes: 30,
} as const;

export const airports = [
  "Glasgow Airport (GLA)",
  "Edinburgh Airport (EDI)",
  "Glasgow Prestwick Airport (PIK)",
  "Aberdeen Airport (ABZ)",
  "Inverness Airport (INV)",
  "Newcastle Airport (NCL)",
  "Manchester Airport (MAN)",
] as const;
