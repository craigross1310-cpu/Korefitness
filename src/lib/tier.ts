import { notFound } from "next/navigation";

/**
 * Package tiers. One codebase, three offerings, chosen per deployment with the
 * server-only KORE_TIER environment variable:
 *   minimum — booking, memberships & payments, owner tools
 *   pro     — + member goals and weekly coach check-ins
 *   premium — + business insights and churn-risk alerts
 * Defaults to premium (everything) when unset.
 */
export type Tier = "minimum" | "pro" | "premium";

const RANK: Record<Tier, number> = { minimum: 0, pro: 1, premium: 2 };

export const TIER_INFO: Record<Tier, { name: string; summary: string; includes: string[] }> = {
  minimum: {
    name: "Minimum",
    summary: "Class booking, memberships and payments.",
    includes: ["Class timetable & booking", "Memberships via Stripe", "Owner dashboard"],
  },
  pro: {
    name: "Pro",
    summary: "Everything in Minimum, plus goals and weekly check-ins.",
    includes: ["Everything in Minimum", "Member goals", "Weekly coach check-ins"],
  },
  premium: {
    name: "Premium",
    summary: "Everything in Pro, plus business insights and churn alerts.",
    includes: ["Everything in Pro", "Business insights", "Churn-risk alerts"],
  },
};

export function getTier(): Tier {
  const t = process.env.KORE_TIER?.toLowerCase();
  return t === "minimum" || t === "pro" || t === "premium" ? t : "premium";
}

export type Features = { tier: Tier; goals: boolean; insights: boolean };

export function getFeatures(): Features {
  const tier = getTier();
  return { tier, goals: RANK[tier] >= RANK.pro, insights: RANK[tier] >= RANK.premium };
}

/** 404 when the current package doesn't include a feature. */
export function requireFeature(feature: "goals" | "insights") {
  if (!getFeatures()[feature]) notFound();
}

export const isDemo = () => process.env.DEMO_MODE === "1";
