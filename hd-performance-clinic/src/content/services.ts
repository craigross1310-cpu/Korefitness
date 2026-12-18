/**
 * Treatments, names, taglines and prices exactly as published on the
 * HD Performance Clinic price list. Descriptions explain each treatment in
 * plain, general terms; they make no clinical claims.
 *
 * `null` values were not on the price list and render as "to be confirmed".
 */

export type IconName = "deep" | "sports" | "cupping" | "posture" | "crown" | "blood";

export type Service = {
  slug: string;
  name: string;
  /** Short display name used in menus and form options. */
  shortName: string;
  tagline: string;
  price: number;
  duration: string | null;
  icon: IconName;
  signature?: boolean;
  summary: string;
  description: string;
  suitableFor: string;
  benefits: string[];
  goodToKnow: string[];
  /** Details the clinic still needs to confirm. */
  pending?: string[];
};

export const services: Service[] = [
  {
    slug: "deep-tissue-massage",
    name: "Deep Tissue Massage",
    shortName: "Deep Tissue",
    tagline: "Target. Relieve. Perform.",
    price: 55,
    duration: null,
    icon: "deep",
    summary: "Slow, focused pressure for tension a lighter massage can't reach.",
    description:
      "Slow, deliberate pressure worked into the deeper layers of muscle and connective tissue. Each session is centred on the areas holding the most tension, with pressure adjusted to what feels right for you.",
    suitableFor:
      "Anyone carrying stubborn tightness or knots, whether it comes from training, physical work or long hours at a desk.",
    benefits: [
      "Targets specific areas of tension",
      "Works into the deeper layers of muscle",
      "Pressure tailored to you throughout",
      "Can help you feel looser and move more freely",
    ],
    goodToKnow: [
      "Deep tissue work is firm. Speak up at any point and the pressure will be adjusted.",
      "Some people feel a little tender for a day or so afterwards.",
    ],
  },
  {
    slug: "sports-massage",
    name: "Sports Massage",
    shortName: "Sports Massage",
    tagline: "Prepare. Perform. Recover.",
    price: 55,
    duration: null,
    icon: "sports",
    summary: "Built around how you train, whether you're preparing, mid-block or recovering.",
    description:
      "A performance-focused massage that fits around your training. Whether you're preparing for an event, in the middle of a heavy training block or recovering afterwards, the session concentrates on the muscle groups your sport asks the most of.",
    suitableFor:
      "Athletes, fighters, runners, gym-goers and anyone with an active lifestyle, from first-timers to competitors.",
    benefits: [
      "Fits around your training and competition",
      "Focus on the areas your sport demands most",
      "Can help ease post-training tightness",
      "Part of a consistent recovery routine",
    ],
    goodToKnow: [
      "Let the clinic know when your next session or event is, so treatment can be timed around it.",
      "Comfortable training clothes are ideal.",
    ],
  },
  {
    slug: "cup-me-loose",
    name: "Cup Me Loose",
    shortName: "Cup Me Loose (Cupping)",
    tagline: "Cup it. Release it. Feel it.",
    price: 55,
    duration: null,
    icon: "cupping",
    summary: "The clinic's cupping treatment: suction that lifts rather than presses.",
    description:
      "The clinic's cupping treatment. Cups create gentle suction over the skin, lifting the soft tissue beneath rather than pressing into it. It's a different way of working through tight areas.",
    suitableFor:
      "Anyone curious about cupping, or anyone who wants an alternative to traditional pressure-based massage.",
    benefits: [
      "A lifting rather than pressing approach",
      "Can help release areas of tightness",
      "A change from hands-on pressure alone",
      "Guided by how your body responds",
    ],
    goodToKnow: [
      "Cupping often leaves temporary circular marks on the skin. These usually fade within a few days.",
      "Mention any skin conditions, medication or health concerns before your session.",
    ],
  },
  {
    slug: "posture-reset",
    name: "Posture Reset",
    shortName: "Posture Reset",
    tagline: "Realign. Reset. Restore.",
    price: 60,
    duration: null,
    icon: "posture",
    summary: "A session centred on posture and the tension daily habits leave behind.",
    description:
      "A session centred on posture and the tension patterns that build up from how you sit, stand, train and work. It looks at the bigger picture of how you carry yourself, not just one sore spot.",
    suitableFor:
      "Desk-based workers, drivers and anyone who is conscious of their posture or feels stiff from daily habits.",
    benefits: [
      "Looks at how you hold yourself day to day",
      "Addresses tension linked to daily habits",
      "Takes a whole-body view, not just one area",
      "Guidance tailored to you",
    ],
    goodToKnow: [
      "If you're unsure whether this or a massage suits you better, ask and you'll be guided to the right session.",
    ],
    pending: ["Exact session format"],
  },
  {
    slug: "the-full-boona",
    name: "The Full Boona",
    shortName: "The Full Boona",
    tagline: "The signature session.",
    price: 60,
    duration: null,
    icon: "crown",
    signature: true,
    summary: "The signature session, given the crown on the clinic's price list.",
    description:
      "The Full Boona is HD Performance Clinic's signature treatment, given the crown on the clinic's price list. It's the clinic's most complete session, for when you want the full experience.",
    suitableFor:
      "Anyone who wants the clinic's complete treatment, or who can't decide and wants a bit of everything. Just ask.",
    benefits: [],
    goodToKnow: [
      "Not sure what you get? Ask before booking and you'll be talked through it.",
    ],
    pending: ["What's included in the session"],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);

/** Options for the enquiry form. */
export const enquiryOptions = [
  ...services.map((s) => ({ value: s.slug, label: `${s.shortName} (£${s.price})` })),
  { value: "advanced-trt-xl", label: "Advanced TRT XL Blood Test" },
  { value: "dopamine-partnership", label: "Dopamine partnership offer" },
  { value: "not-sure", label: "Not sure yet. Please guide me." },
];
