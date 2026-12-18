/**
 * Business details for HD Performance Clinic.
 *
 * Everything here comes from the material the clinic has published (price
 * list, location post, blood-testing graphic and partnership post). Any value
 * set to `null` was NOT supplied and is shown on the site as a clearly marked
 * "to be confirmed" placeholder. Fill these in and the placeholders disappear.
 */

export const site = {
  name: "HD Performance Clinic",
  shortName: "HD Performance",
  tagline: "Performance. Recovery. Results.",
  bio: [
    "14+ Years' Clinical Experience in Physiotherapy & OT",
    "Elite athlete & everyday client care",
    "Pain • Injuries • Imbalances • Rehab",
  ],
  description:
    "14+ years' clinical experience in physiotherapy and occupational therapy. Treatment for pain, injuries, imbalances and rehab. Sports, deep tissue massage, cupping and posture work in Glasgow, with advanced 64-biomarker blood testing through HD Blood Clinic.",

  /** Set to false once this goes live on the clinic's own domain. */
  isDemo: true,

  address: {
    line1: "70 Strathclyde St",
    city: "Glasgow",
    postcode: "G40 4JR",
    full: "70 Strathclyde St, Glasgow G40 4JR",
    note: "Our new location",
  },

  instagram: {
    handle: "hd_performance_clinic",
    url: "https://www.instagram.com/hd_performance_clinic/",
    /** Opens a direct message thread with the clinic on Instagram. */
    dmUrl: "https://ig.me/m/hd_performance_clinic",
  },

  // ---- Not supplied: shown as placeholders until confirmed ----------------
  phone: null as string | null,
  email: null as string | null,
  openingHours: null as { days: string; hours: string }[] | null,
  /** A third-party booking link (e.g. Fresha, Setmore). Bookings are currently via Instagram DM. */
  bookingUrl: null as string | null,

  /** "…are cash only" appears on the Location highlight cover; confirm wording. */
  payment: "Cash only",
  paymentConfirmed: false,

  practitioner: {
    /** First name taken from the pinned "Welcome … to the team. Thank you Hannah" post. */
    name: "Hannah",
    surname: null as string | null,
    /** Professional title / registration (e.g. HCPC) not supplied. */
    title: null as string | null,
    qualifications: null as string[] | null,
    experience: "14+ years' clinical experience in physiotherapy & occupational therapy",
    experienceYears: "14+",
    memberships: null as string[] | null,
  },
} as const;

export const mapsQuery = encodeURIComponent(site.address.full);
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
export const mapsEmbed = `https://www.google.com/maps?q=${mapsQuery}&z=15&output=embed`;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/treatments", label: "Treatments & Services" },
  { href: "/blood-testing", label: "Blood Testing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact / Book" },
] as const;

/** The taglines printed on the clinic's own price list and graphics. */
export const brandLines = [
  "Target. Relieve. Perform.",
  "Prepare. Perform. Recover.",
  "Cup it. Release it. Feel it.",
  "Realign. Reset. Restore.",
  "Know your blood. Know your body.",
  "Pain. Injuries. Imbalances. Rehab.",
  "Performance. Recovery. Results.",
];

export const partner = {
  name: "Dopamine",
  fullName: "Dopamine Wellness & Recovery",
  location: "East Kilbride",
  summary:
    "HD Performance Clinic has partnered with Dopamine, East Kilbride's premium wellness and recovery experience — state-of-the-art facilities designed to help you recover, reset and perform at your best.",
  offers: [
    {
      audience: "For Dopamine members",
      value: "£10 off",
      detail: "any treatment with HD Performance Clinic",
    },
    {
      audience: "For HD Performance clients",
      value: "20% off",
      detail: "any session at Dopamine",
    },
  ],
  images: [1, 2, 3, 4, 5, 6].map((n) => `/images/dopamine-${n}.jpg`),
};

/** Focus areas, as listed in the clinic's Instagram bio. */
export const focusAreas = [
  {
    title: "Pain",
    body: "Aches and pain that keep coming back, or that get in the way of training, work and everyday life.",
  },
  {
    title: "Injuries",
    body: "Sports and everyday injuries, from strains picked up in training to problems that have lingered.",
  },
  {
    title: "Imbalances",
    body: "Tightness, weakness or asymmetry that changes how you move, often before you notice it.",
  },
  {
    title: "Rehab",
    body: "Structured support to help you return to training, competition and daily activity.",
  },
];

/** Posts from the clinic's Instagram grid. */
export const instagramPosts = [
  { src: "/images/ig-welcome.jpg", alt: "Welcome HD Performance Clinic to the team: top level training, top level recovery. Thank you Hannah.", w: 437, h: 490 },
  { src: "/images/ig-fighter.jpg", alt: "A boxer in training", w: 437, h: 474 },
  { src: "/images/practitioner-gym.jpg", alt: "HD Performance Clinic in the gym beside the boxing ring", w: 1320, h: 1647 },
  { src: "/images/ig-selfie.jpg", alt: "Hannah with a client in the gym", w: 437, h: 325 },
  { src: "/images/ig-treatment.jpg", alt: "Treatment video: \"Your traps they…\"", w: 334, h: 487 },
];
