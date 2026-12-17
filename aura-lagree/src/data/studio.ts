/**
 * Single source of truth for studio-wide business information.
 * Sources: auralagreestudio.co.uk (home, FAQ, footer) and the studio's
 * public Arketa booking profile, reviewed 17 December 2026.
 */

export const studio = {
  name: "Aura Lagree Studio",
  shortName: "Aura Lagree",
  tagline: "Glasgow's home of Lagree",
  /** The studio's own description of itself on the current website. */
  claim: "Glasgow's first Lagree studio",
  email: "hello@auralagreestudio.co.uk",
  instagramHandle: "@auralagreestudio",
  instagramUrl: "https://www.instagram.com/auralagreestudio/",
  currentWebsite: "https://www.auralagreestudio.co.uk/",
  address: {
    line1: "100 Carnegie Road",
    locality: "Hillington",
    city: "Glasgow",
    postcode: "G52 4JZ",
    country: "United Kingdom",
    /** From the studio FAQ. */
    entrance: "Our main door faces directly on to Carnegie Road.",
    parking: "There is plenty of on-street parking.",
    lat: 55.8552182,
    lng: -4.3617423,
  },
  classLengthMinutes: 45,
  /** max_capacity on every class in the studio's live booking system. */
  classCapacity: 12,
  timezone: "Europe/London",
} as const;

export const fullAddress = `${studio.address.line1}, ${studio.address.locality}, ${studio.address.city}, ${studio.address.postcode}`;

const mapsQuery = encodeURIComponent(`${studio.address.line1}, ${studio.address.locality}, ${studio.address.city} ${studio.address.postcode}`);

export const maps = {
  // Direct keyless embed endpoint (the /maps?output=embed form redirects here)
  embed: `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${encodeURIComponent(`${studio.address.line1}, ${studio.address.locality}, ${studio.address.city} ${studio.address.postcode}`).replace(/%20/g, "+")}!6i15`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`,
  place: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
};

/**
 * Official booking platform: Arketa.
 * The current website embeds Arketa's widgets (schedule, pricing cards and
 * reviews) via app.arketa.co/iframe/... with app.arketa.co/scripts/embed.js.
 * These are the only booking routes used anywhere on this site.
 */
export const booking = {
  provider: "Arketa",
  studioPage: "https://app.arketa.co/auralagreestudio",
  schedule: "https://app.arketa.co/auralagreestudio/schedule",
  pricing: "https://app.arketa.co/auralagreestudio/pricing",
  embed: {
    schedule: "https://app.arketa.co/iframe/auralagreestudio/schedule",
    pricing: "https://app.arketa.co/iframe/auralagreestudio/pricing/cards",
    script: "https://app.arketa.co/scripts/embed.js",
  },
} as const;

export const nav = [
  { href: "/the-lagree-method", label: "The Method" },
  { href: "/classes", label: "Classes" },
  { href: "/timetable", label: "Timetable" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "Studio & Contact" },
] as const;

/** Facilities confirmed in the studio FAQ. */
export const facilities = [
  { title: "Two changing rooms", detail: "Modern, newly built and mixed gender." },
  { title: "Showers", detail: "In both changing rooms." },
  { title: "Hairdryers", detail: "So you can head straight back out." },
  { title: "Lockers", detail: "Secure storage for your belongings." },
  { title: "Two toilets", detail: "Mixed gender." },
  { title: "On-street parking", detail: "Plenty of it, right on Carnegie Road." },
] as const;

/** Grip socks, from the FAQ (prices as published). */
export const gripSocks = {
  required: true,
  options: [
    { name: "Branded crew socks", price: "£10" },
    { name: "Unbranded ankle socks", price: "£6" },
  ],
} as const;

/** Key studio policies, summarised from the FAQ and Arketa policy text. */
export const policies = {
  arriveEarlyMinutes: 10,
  lateArrival:
    "Lagree is a continuous 45-minute class, so latecomers can't be accepted under any circumstances. The studio door is locked once class begins.",
  cancellationHours: 12,
  cancellation:
    "Cancel at least 12 hours before class and the credit returns to your account. Cancellations within 12 hours forfeit the credit on credit-based memberships and class packs; unlimited intro offers are charged a £5 fee.",
  noShow: "No-shows are charged a £10 penalty fee and the credit is forfeited.",
  minimumAge:
    "You must be 18 or over. 16 and 17 year olds may train with written consent from a parent or guardian.",
} as const;
