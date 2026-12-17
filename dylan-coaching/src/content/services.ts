/**
 * =============================================================================
 *  COACHING SUB PAGES
 * =============================================================================
 *  Each entry becomes its own page at /coaching/<slug>, and a card on the
 *  Home and Coaching pages. To add a service, add an entry here: the page,
 *  navigation cards, footer links and sitemap pick it up automatically.
 *
 *  Copy describes the approach only. Don't add prices, durations or results
 *  until Dylan has confirmed them.
 * =============================================================================
 */
import { photos, type Photo } from "./site";

export type Service = {
  slug: string;
  number: string;
  /** Full title, used for the page heading and cards. */
  title: string;
  /** Short label for links and breadcrumbs. */
  label: string;
  /** One-line summary for cards. */
  short: string;
  /** Hero headline: two lines, the second picked out in the accent colour. */
  headline: [string, string];
  intro: string;
  photo: Photo;
  heroPhoto: Photo;
  /** "This is for you if…" */
  forYouIf: string[];
  focusTitle: string;
  focus: Array<{ title: string; body: string }>;
  approach: { title: string; body: string[]; photo: Photo };
  /** Closing call-to-action headline. */
  ctaTitle: string;
  seo: { title: string; description: string };
};

export const services: Service[] = [
  {
    slug: "fat-loss",
    number: "01",
    title: "Fat Loss & Body Transformation",
    label: "Fat loss",
    short: "Lose body fat, keep your strength and change how you look and feel — with a plan you can actually stick to.",
    headline: ["Lose the fat.", "Keep the progress."],
    intro:
      "Fat loss coaching that doesn't rely on crash diets or punishing routines. A structured plan, built around you, that strips body fat while protecting the muscle and strength you've worked for.",
    photo: photos.fatLoss,
    heroPhoto: photos.kettlebell,
    forYouIf: [
      "You've tried diets that left you hungry, flat and back where you started.",
      "You want to look leaner and feel more confident in your own skin.",
      "You need a plan that fits around work, family and real life.",
      "You want someone keeping you accountable when motivation dips.",
    ],
    focusTitle: "What coaching focuses on",
    focus: [
      { title: "Steady fat loss", body: "Lose body fat at a pace you can sustain, without extremes." },
      { title: "Protecting muscle", body: "Training that keeps your strength and shape while the fat comes off." },
      { title: "Body composition", body: "Change what the mirror shows, not just what the scales say." },
      { title: "Structured training", body: "Clear sessions, clear progression — you'll always know what to do and why." },
      { title: "Consistency & accountability", body: "Regular contact keeps you on track through busy weeks and slow ones." },
    ],
    approach: {
      title: "No extremes. No guesswork.",
      body: [
        "Lasting fat loss comes from doing the basics well for long enough: a sensible approach to food, training with purpose and habits that survive real life.",
        "The plan adapts as you progress, so you keep moving forward instead of stalling and starting over.",
      ],
      photo: photos.barbellGrip,
    },
    ctaTitle: "Your transformation starts here.",
    seo: {
      title: "Fat Loss & Body Transformation Coaching",
      description:
        "Fat loss coaching with Dylan, The OG Coach. Lose body fat, keep your strength and change your body composition with structured training and real accountability.",
    },
  },
  {
    slug: "muscle-building",
    number: "02",
    title: "Muscle Building & Physique Development",
    label: "Muscle building",
    short: "Structured, progressive training that builds muscle where it matters and shapes a physique you're proud of.",
    headline: ["Build muscle.", "Shape the physique."],
    intro:
      "Progressive, purposeful training for people who want to add size, strength and shape — and who are done with programmes that stopped working months ago.",
    photo: photos.muscle,
    heroPhoto: photos.dumbbell,
    forYouIf: [
      "You're training, but progress has stalled.",
      "You want to add size and shape in the right places.",
      "You're not sure whether you're eating enough to grow.",
      "You want feedback on your form and your programme.",
    ],
    focusTitle: "What coaching focuses on",
    focus: [
      { title: "Progressive training", body: "A programme that builds week on week, so you keep getting stronger." },
      { title: "Physique priorities", body: "Training built around the areas you most want to develop." },
      { title: "Eating to grow", body: "Nutrition that supports building muscle without unnecessary fat gain." },
      { title: "Form & technique", body: "Guidance so every rep counts and you train safely for the long term." },
      { title: "Recovery", body: "Sleep, rest and training volume balanced so your body can actually adapt." },
    ],
    approach: {
      title: "Train with purpose.",
      body: [
        "Every session should have a clear reason behind it. Good form, smart progression and enough recovery are what turn effort into muscle.",
        "Your training is reviewed and adjusted as you progress, so the plan keeps working as you get stronger.",
      ],
      photo: photos.pullup,
    },
    ctaTitle: "Build your best physique.",
    seo: {
      title: "Muscle Building & Physique Coaching",
      description:
        "Muscle building coaching with Dylan, The OG Coach. Progressive, structured training and nutrition to add size, strength and shape.",
    },
  },
  {
    slug: "nutrition",
    number: "03",
    title: "Nutrition Coaching & Lifestyle",
    label: "Nutrition",
    short: "Understand food, fuel your training and build eating habits that fit your life — no extremes, no guesswork.",
    headline: ["Eat with intent.", "Live without extremes."],
    intro:
      "No crash diets and no banned foods. Nutrition coaching is about understanding what you eat, why it matters and how to make it work for your goals and your life.",
    photo: photos.nutrition,
    heroPhoto: photos.mealFlatlay,
    forYouIf: [
      "You're confused by conflicting nutrition advice.",
      "You've followed strict diets that you couldn't keep up.",
      "You want to fuel your training properly.",
      "You want eating habits that last beyond the next few weeks.",
    ],
    focusTitle: "What nutrition coaching covers",
    focus: [
      { title: "Personalised guidance", body: "Nutrition set around your goal, body, schedule and preferences." },
      { title: "Understanding food", body: "Learn how food affects energy, performance and body composition." },
      { title: "Sustainable eating", body: "Habits that survive weekends, holidays and busy weeks." },
      { title: "Fuelling your training", body: "Eat to perform, recover and get more out of every session." },
      { title: "Long-term consistency", body: "Build a relationship with food you can keep for life." },
    ],
    approach: {
      title: "Food that works for you.",
      body: [
        "Nutrition should fuel your training, fit your life and never feel like a punishment.",
        "Instead of handing you a rigid meal plan, coaching helps you understand your choices — so you can keep making good ones on your own.",
      ],
      photo: photos.mealPlate,
    },
    ctaTitle: "Fuel the change.",
    seo: {
      title: "Nutrition Coaching",
      description:
        "Nutrition coaching with Dylan, The OG Coach. Personalised, sustainable nutrition that fuels your training and fits your life — no crash diets, no banned foods.",
    },
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}

/** The "How it works" sub page, listed alongside the services. */
export const howItWorksLink = {
  href: "/coaching/how-it-works",
  label: "How it works",
  title: "How coaching works",
  short: "Why personalised coaching beats generic plans, and the four steps from application to transformation.",
};

/** Every coaching sub page, for footer links and the sitemap. */
export const coachingSubPages = [
  ...services.map((s) => ({ href: `/coaching/${s.slug}`, label: s.label })),
  { href: howItWorksLink.href, label: howItWorksLink.label },
];
