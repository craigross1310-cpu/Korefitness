/**
 * =============================================================================
 *  SITE CONTENT — edit this file to update the website.
 * =============================================================================
 *  Everything a visitor reads or sees (copy, photos, links, form URLs and
 *  transformation profiles) lives in this folder so it can be updated without
 *  touching page layouts.
 *
 *  ⚠︎ PLACEHOLDERS
 *  - Photos marked `placeholder: true` are licensed stand-in images
 *    (see /public/images/CREDITS.md). Replace them with Dylan's own photos
 *    by dropping a new file in /public/images and changing `src` below.
 *  - Text wrapped in `confirm(...)` is shown on the site as a clearly marked
 *    "to confirm" note. Replace it with Dylan's approved wording.
 *  - Nothing here states qualifications, prices, package lengths or client
 *    results. Add them only once Dylan has confirmed them.
 * =============================================================================
 */

export type Photo = {
  src: string;
  alt: string;
  /** Stand-in image to be replaced with Dylan's own photography. */
  placeholder?: boolean;
  /** CSS object-position, for art direction. */
  position?: string;
};

/** Marks copy that must be confirmed by Dylan before launch. */
export type Confirm = { confirm: string };
export const confirm = (note: string): Confirm => ({ confirm: note });

// -----------------------------------------------------------------------------
// Brand & contact
// -----------------------------------------------------------------------------

export const brand = {
  name: "Dylan",
  wordmark: "The OG Coach",
  fullName: "Dylan — The OG Coach",
  role: "Body Transformation & Nutrition Coach",
  /** Taken from Dylan's Instagram bio. */
  bio: "Helping men & women lose fat, build muscle & transform their body.",
  mantra: ["No extremes.", "No guesswork.", "Real coaching.", "Real results."],
  avatar: {
    src: "/images/dylan-avatar.jpg",
    alt: "Dylan, The OG Coach",
  } satisfies Photo,
} as const;

export const social = {
  instagram: {
    handle: "@dylantheogcoach",
    url: "https://www.instagram.com/dylantheogcoach/",
    /** Instagram direct-message link. */
    dm: "https://ig.me/m/dylantheogcoach",
  },
  linktree: {
    label: "linktr.ee/the.og.coach",
    url: "https://linktr.ee/the.og.coach",
  },
} as const;

/**
 * The two Google Forms. Submissions go straight to Dylan's Google account.
 * `embedHeight` is the iframe height (px) needed to show every question
 * without an inner scrollbar; measured for mobile and desktop widths.
 */
export const forms = {
  personalTraining: {
    id: "apply-1-1",
    analyticsKey: "personal_training_application",
    eyebrow: "Route 01 — Ready to start",
    title: "Apply for 1-1 Personal Training",
    intro:
      "Ready to take the next step? Complete the application below and tell Dylan more about your goals.",
    url: "https://docs.google.com/forms/d/e/1FAIpQLScHy4i9GbNxm-NpYj6RmhVx32rsNlRJ045AwWIHdzTh_KWxUQ/viewform",
    embedHeight: { mobile: 2680, desktop: 2420 },
    questions: 12,
  },
  enquiry: {
    id: "enquire",
    analyticsKey: "coaching_enquiry",
    eyebrow: "Route 02 — Online coaching",
    title: "Enquire about Coaching",
    intro:
      "Have questions or want to find out more about working together? Send an enquiry and take the first step.",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSekCVPTgXo_iIFn2eWk6pyR9ADIRosIJ-jC_uzkRnfY7aEhqQ/viewform",
    embedHeight: { mobile: 2680, desktop: 2420 },
    questions: 12,
  },
} as const;

export type FormKey = keyof typeof forms;

// -----------------------------------------------------------------------------
// Navigation
// -----------------------------------------------------------------------------

export const nav = [
  { label: "Home", href: "/" },
  { label: "Coaching", href: "/coaching" },
  { label: "About", href: "/about" },
  { label: "Transformations", href: "/transformations" },
  { label: "Apply", href: "/apply" },
] as const;

/** Whether each page opens on a dark or a light hero (sets the header colour). */
export const heroTone: Record<string, "dark" | "light"> = {
  "/": "dark",
  "/coaching": "light",
  "/coaching/how-it-works": "light",
  "/about": "dark",
  "/transformations": "dark",
  "/apply": "light",
};

// -----------------------------------------------------------------------------
// Photography
// -----------------------------------------------------------------------------

export const photos = {
  homeHero: {
    src: "/images/hero-back-pose.jpg",
    alt: "Athlete showing back and arm development against a black background",
    placeholder: true,
    position: "62% 30%",
  },
  intro: {
    src: "/images/training-man-gym.jpg",
    alt: "Man training in a dark, industrial gym",
    placeholder: true,
    position: "50% 30%",
  },
  fatLoss: {
    src: "/images/service-fat-loss.jpg",
    alt: "Barbell lift in a dimly lit gym",
    placeholder: true,
    position: "50% 50%",
  },
  muscle: {
    src: "/images/service-muscle.jpg",
    alt: "Man performing a barbell curl",
    placeholder: true,
    position: "40% 40%",
  },
  nutrition: {
    src: "/images/service-nutrition.jpg",
    alt: "A balanced plate of vegetables, grains and protein",
    placeholder: true,
    position: "50% 50%",
  },
  coachingHero: {
    src: "/images/coaching-hero.jpg",
    alt: "Athlete preparing for a barbell bench press",
    placeholder: true,
    position: "50% 50%",
  },
  coachingSession: {
    src: "/images/coaching-session.jpg",
    alt: "Coach guiding a client through an exercise",
    placeholder: true,
    position: "50% 40%",
  },
  gymRack: {
    src: "/images/gym-rack.jpg",
    alt: "Squat rack in a quiet gym",
    placeholder: true,
    position: "50% 50%",
  },
  gymDark: {
    src: "/images/gym-dark.jpg",
    alt: "Empty gym floor in low light",
    placeholder: true,
    position: "50% 60%",
  },
  barbellGrip: {
    src: "/images/barbell-grip.jpg",
    alt: "Close-up of hands gripping a barbell",
    placeholder: true,
    position: "50% 50%",
  },
  dumbbell: {
    src: "/images/dumbbell-grab.jpg",
    alt: "Hand lifting a dumbbell from the rack",
    placeholder: true,
    position: "50% 50%",
  },
  womanBack: {
    src: "/images/training-woman-back.jpg",
    alt: "Woman with a barbell across her shoulders",
    placeholder: true,
    position: "50% 35%",
  },
  kettlebell: {
    src: "/images/kettlebell.jpg",
    alt: "Man swinging a kettlebell",
    placeholder: true,
    position: "50% 40%",
  },
  womanSquat: {
    src: "/images/woman-squat.jpg",
    alt: "Woman setting up for a barbell squat",
    placeholder: true,
    position: "50% 40%",
  },
  mealPlate: {
    src: "/images/meal-plate.jpg",
    alt: "Prepared meal with vegetables and grains",
    placeholder: true,
    position: "50% 50%",
  },
  mealFlatlay: {
    src: "/images/meal-flatlay.jpg",
    alt: "Plates of fresh food on a wooden table",
    placeholder: true,
    position: "50% 50%",
  },
  pullup: {
    src: "/images/pullup-bw.jpg",
    alt: "Black and white photo of an athlete training",
    placeholder: true,
    position: "50% 30%",
  },
  aboutPortrait: {
    src: "/images/about-portrait.jpg",
    alt: "Black and white photo of an athlete mid pull-up — to be replaced with a portrait of Dylan",
    placeholder: true,
    position: "50% 25%",
  },
} satisfies Record<string, Photo>;
