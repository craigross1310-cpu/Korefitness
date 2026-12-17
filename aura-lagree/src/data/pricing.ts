/**
 * Prices and terms exactly as listed on the studio's Arketa pricing page
 * (embedded at auralagreestudio.co.uk/pricing), reviewed 17 December 2026.
 * "Per class" figures are simple arithmetic (price ÷ credits).
 * Every purchase is completed in Arketa: there is no checkout on this site.
 */

export type PriceGroup = "intro" | "membership" | "pack" | "offer" | "gift";

export type PriceOption = {
  id: string;
  group: PriceGroup;
  name: string;
  /** Name as listed in the booking system, for cross-checking. */
  listedAs: string;
  price: number | null;
  cadence?: "month";
  credits: number | "unlimited" | null;
  validity: string;
  headline: string;
  perks: string[];
  terms: string[];
  badge?: string;
  soldOut?: boolean;
  /** Studio's own stated saving, where given. */
  saving?: string;
};

const membershipPerks = [
  "One free guest pass every billing cycle",
  "Can't use your credits one month? Email the studio to roll them over",
  "Priority booking up to 3 weeks ahead",
];

const membershipTerms = [
  "3-month minimum commitment, billed monthly from the purchase date",
  "After the initial commitment, cancel with 14 days' notice before the next billing date",
  "12-hour cancellation policy; late cancellation and no-show policy applies",
];

export const pricing: PriceOption[] = [
  {
    id: "starter-trial",
    group: "intro",
    name: "Starter Trial",
    listedAs: "Starter Trial - 3 classes for £45",
    price: 45,
    credits: 3,
    validity: "Use within 3 weeks, from the date of purchase",
    headline: "New to Lagree? Start here. Build confidence, learn the method, and feel the signature shake in just three sessions.",
    perks: ["Redeemable for all classes", "Pairs perfectly with Foundations"],
    terms: ["Activates from the sale date", "No-show and late cancellation policy applies"],
    badge: "New clients",
  },
  {
    id: "starter-membership",
    group: "membership",
    name: "Starter",
    listedAs: "Starter Membership - 4 x Class Credits",
    price: 79,
    cadence: "month",
    credits: 4,
    validity: "4 credits each month",
    headline: "Once a week, every week.",
    perks: membershipPerks,
    terms: membershipTerms,
    saving: "Saving £21 per month",
  },
  {
    id: "regular-membership",
    group: "membership",
    name: "Regular",
    listedAs: "Regular Membership - 8 x Class Credits (most popular)",
    price: 139,
    cadence: "month",
    credits: 8,
    validity: "8 credits each month",
    headline: "Twice a week, and the studio's most popular membership.",
    perks: membershipPerks,
    terms: [...membershipTerms, "Limited availability"],
    badge: "Most popular",
    saving: "Saving £61 per month",
  },
  {
    id: "dedicated-membership",
    group: "membership",
    name: "Dedicated",
    listedAs: "Dedicated Membership - 12 x class credits",
    price: 169,
    cadence: "month",
    credits: 12,
    validity: "12 credits each month",
    headline: "Around three a week: the top end of the 2–3 classes the studio recommends for results.",
    perks: membershipPerks,
    terms: membershipTerms,
    saving: "Saving £131 per month",
  },
  {
    id: "unlimited",
    group: "membership",
    name: "Unlimited",
    listedAs: "UNLIMITED Lagree",
    price: 199,
    cadence: "month",
    credits: "unlimited",
    validity: "Unlimited classes each month",
    headline: "Truly unlimited: come every single day if you wish, for as low as £6.60 per class.",
    perks: [
      "One free guest pass every billing cycle",
      "Pause for up to 2 months a year, consecutively or not",
      "Priority booking up to 3 weeks ahead",
    ],
    terms: membershipTerms,
    soldOut: true,
  },
  {
    id: "single",
    group: "pack",
    name: "Single Class",
    listedAs: "Single Class",
    price: 25,
    credits: 1,
    validity: "Expires one month after purchase",
    headline: "Perfect for first-timers or dropping in for a powerful, full-body workout.",
    perks: ["Redeemable for all classes"],
    terms: [],
  },
  {
    id: "three-pack",
    group: "pack",
    name: "3 Class Pack",
    listedAs: "3 class pack",
    price: 66,
    credits: 3,
    validity: "Use within one month",
    headline: "Short of time this month but still want that endorphin release.",
    perks: ["Redeemable against all classes"],
    terms: [],
  },
  {
    id: "twenty-pack",
    group: "pack",
    name: "20 Class Pack",
    listedAs: "20 class pack",
    price: 310,
    credits: 20,
    validity: "Check expiry at checkout",
    headline: "Your 20-class Lagree transformation, for clients ready to train with intention.",
    perks: ["The best results come from 2–3 classes per week"],
    terms: [],
  },
  {
    id: "bf-five",
    group: "offer",
    name: "5 Class Pack + 1 Bonus",
    listedAs: "BLACK FRIDAY 5 class pack + 1 bonus credit",
    price: 110,
    credits: 6,
    validity: "Use within 2 months",
    headline: "Five classes plus one bonus credit to build momentum.",
    perks: ["Redeemable for all in-person classes"],
    terms: ["Seasonal Black Friday offer, while listed"],
    badge: "Limited time",
  },
  {
    id: "bf-ten",
    group: "offer",
    name: "10 Class Pack + 2 Bonus",
    listedAs: "BLACK FRIDAY 10 class pack + 2 bonus credits",
    price: 200,
    credits: 12,
    validity: "Use within 3 months",
    headline: "Ten classes plus two bonus credits.",
    perks: ["Redeemable for all in-person classes"],
    terms: ["Seasonal Black Friday offer, while listed"],
    badge: "Limited time",
  },
  {
    id: "gift-card",
    group: "gift",
    name: "Gift Card",
    listedAs: "Gift Card",
    price: null,
    credits: null,
    validity: "Any value",
    headline: "Gift someone special.",
    perks: [],
    terms: [],
  },
];

export const pricingMeta = {
  checkedOn: "17 December 2026",
  source: "Aura Lagree's Arketa pricing page",
} as const;

export const byGroup = (g: PriceGroup) => pricing.filter((p) => p.group === g);
export const priceById = (id: string) => pricing.find((p) => p.id === id)!;

export function perClass(p: PriceOption): string | null {
  if (p.price == null || typeof p.credits !== "number") return null;
  const v = p.price / p.credits;
  return `£${Number.isInteger(v) ? v : v.toFixed(2)}`;
}

export const formatPrice = (n: number) => `£${n}`;
