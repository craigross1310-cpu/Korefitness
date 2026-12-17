/**
 * Page copy. Edit freely — layouts read from here.
 * See the header of ./site.ts for how placeholders work.
 */
import { confirm, photos, type Confirm, type Photo } from "./site";

// -----------------------------------------------------------------------------
// Services (Home cards + Coaching page chapters)
// -----------------------------------------------------------------------------

export const services = [
  {
    slug: "body-transformation",
    number: "01",
    title: "Fat Loss & Body Transformation",
    short: "Lose body fat, keep your strength and change how you look and feel — with a plan you can actually stick to.",
    photo: photos.fatLoss,
    href: "/coaching#body-transformation",
  },
  {
    slug: "muscle-building",
    number: "02",
    title: "Muscle Building & Physique Development",
    short: "Structured, progressive training that builds muscle where it matters and shapes a physique you're proud of.",
    photo: photos.muscle,
    href: "/coaching#body-transformation",
  },
  {
    slug: "nutrition",
    number: "03",
    title: "Nutrition Coaching & Lifestyle",
    short: "Understand food, fuel your training and build eating habits that fit your life — no extremes, no guesswork.",
    photo: photos.nutrition,
    href: "/coaching#nutrition",
  },
] as const;

// -----------------------------------------------------------------------------
// Home — The Coaching Difference
// -----------------------------------------------------------------------------

export const coachingDifference = [
  {
    icon: "dumbbell",
    title: "Personalised training",
    body: "Built around your goal, your experience and the time and equipment you actually have — not copied from a template.",
  },
  {
    icon: "salad",
    title: "Tailored nutrition",
    body: "Guidance that fits the way you live and eat, so progress doesn't depend on willpower or cutting out everything you enjoy.",
  },
  {
    icon: "handshake",
    title: "Accountability & support",
    body: "Someone in your corner who checks in, keeps you honest and adjusts the plan when life gets in the way.",
  },
  {
    icon: "sprout",
    title: "Sustainable habits",
    body: "Results you keep. The focus is on habits that last long after the first few weeks of motivation fade.",
  },
] as const;

export const genericVsCoached = {
  generic: ["One-size-fits-all programmes", "Restrictive, all-or-nothing diets", "No one to answer your questions", "Motivation that fades by week three"],
  coached: ["A plan built around you", "Nutrition that fits your life", "Feedback, check-ins and adjustments", "Habits you keep for good"],
};

// -----------------------------------------------------------------------------
// How it works
// -----------------------------------------------------------------------------

export const steps = [
  {
    number: "01",
    title: "Apply",
    body: "Fill in a short application so Dylan understands your goals, your starting point and what's held you back.",
  },
  {
    number: "02",
    title: "Personal Assessment",
    body: "A consultation to talk through your training history, lifestyle and expectations — and make sure you're a good fit.",
  },
  {
    number: "03",
    title: "Your Personalised Plan",
    body: "Training and nutrition built for you, with clear targets and a structure you can follow with confidence.",
  },
  {
    number: "04",
    title: "Build, Progress & Transform",
    body: "Train, check in, adjust and keep moving forward. Consistency compounds — that's where the change happens.",
  },
] as const;

// -----------------------------------------------------------------------------
// Coaching page
// -----------------------------------------------------------------------------

export const bodyTransformation = {
  id: "body-transformation",
  eyebrow: "Chapter 01",
  title: "Body Transformation Coaching",
  lead: "Whether the goal is to strip fat, add muscle or both, the approach is the same: structured training, honest feedback and a plan that adapts as you progress.",
  focus: [
    { title: "Fat loss", body: "Lose body fat steadily while protecting the muscle and strength you've built." },
    { title: "Building muscle", body: "Progressive training that adds size and shape where you want it." },
    { title: "Body composition", body: "Change what the mirror shows, not just what the scales say." },
    { title: "Structured training", body: "Clear sessions, clear progression — you'll always know what to do and why." },
    { title: "Consistency & accountability", body: "Regular contact keeps you on track when motivation dips." },
  ],
  photo: photos.dumbbell,
};

export const nutritionCoaching = {
  id: "nutrition",
  eyebrow: "Chapter 02",
  title: "Nutrition Coaching",
  lead: "No crash diets and no banned foods. Nutrition coaching is about understanding what you eat, why it matters and how to make it work for your goals and your life.",
  pillars: [
    { title: "Personalised guidance", body: "Nutrition set around your goal, body, schedule and preferences." },
    { title: "Understanding food", body: "Learn how food affects energy, performance and body composition." },
    { title: "Sustainable eating", body: "Habits that survive weekends, holidays and busy weeks." },
    { title: "Fuel your training", body: "Eat to perform, recover and get more out of every session." },
    { title: "Long-term consistency", body: "Build a relationship with food you can keep for life." },
  ],
  photo: photos.mealFlatlay,
};

/**
 * "What working with Dylan could involve". Worded as possibilities on purpose:
 * confirm the exact inclusions of each coaching option with Dylan, then edit.
 */
export const experience = {
  id: "experience",
  eyebrow: "Chapter 03",
  title: "The Coaching Experience",
  lead: "Every client is different, so every plan is too. Working together could involve:",
  note: "Exact inclusions depend on the coaching option and are confirmed with you during your consultation.",
  items: [
    { title: "Consultation & assessment", body: "A conversation about your goals, history, lifestyle and what's worked — or hasn't — before." },
    { title: "A personalised training plan", body: "Sessions structured around your goal, experience level and the equipment you have." },
    { title: "Tailored nutrition guidance", body: "Practical nutrition advice built around how you live, not a generic meal plan." },
    { title: "Regular check-ins", body: "Progress reviews to keep you accountable and the plan moving in the right direction." },
    { title: "Form feedback", body: "Technique guidance so you train safely and make every rep count." },
    { title: "Ongoing support & adjustments", body: "Changes to training and nutrition as your body, schedule and goals evolve." },
  ],
};

/** The two ways to work with Dylan, as listed on his Linktree. */
export const coachingOptions = [
  {
    title: "1-1 Personal Training",
    body: "Coaching with Dylan one-to-one. Apply with a short form and Dylan will be in touch about next steps.",
    cta: "Apply for 1-1 training",
    href: "/apply#apply-1-1",
    formKey: "personalTraining",
  },
  {
    title: "Online Coaching",
    body: "Structured coaching wherever you train. Send an enquiry to find out how online coaching with Dylan works.",
    cta: "Enquire about online coaching",
    href: "/apply#enquire",
    formKey: "enquiry",
  },
] as const;

export const whoFor = [
  {
    key: "fat",
    label: "You want to lose body fat",
    title: "Lose fat without losing yourself.",
    body: "You've tried diets that left you hungry, flat and back where you started. You want a way to lose fat that's structured, sensible and sustainable.",
    photo: photos.kettlebell,
  },
  {
    key: "muscle",
    label: "You want to build muscle",
    title: "Add size, strength and shape.",
    body: "You're training, but progress has stalled. You want a programme that's built for you and pushes you in the right way.",
    photo: photos.muscle,
  },
  {
    key: "physique",
    label: "You want a better physique",
    title: "Change what the mirror shows.",
    body: "It's not just about the scales. You want to look leaner, stronger and more athletic — and feel more confident in your own skin.",
    photo: photos.womanBack,
  },
  {
    key: "consistency",
    label: "You struggle with consistency",
    title: "Stop starting over.",
    body: "Good weeks, then nothing. You don't need more motivation — you need a plan that fits your life and someone keeping you on track.",
    photo: photos.barbellGrip,
  },
  {
    key: "structure",
    label: "You want structure & accountability",
    title: "Know exactly what to do — and do it.",
    body: "You're done guessing. You want clear direction, regular check-ins and a coach who expects you to show up.",
    photo: photos.coachingSession,
  },
] as const;

// -----------------------------------------------------------------------------
// About page
// -----------------------------------------------------------------------------

export type StoryBlock = {
  eyebrow: string;
  title: string;
  /** Paragraphs. A Confirm entry renders as a clearly marked placeholder. */
  body: Array<string | Confirm>;
};

export const story: StoryBlock[] = [
  {
    eyebrow: "Who I am",
    title: "Dylan. The OG Coach.",
    body: [
      "I'm Dylan — a body transformation and nutrition coach helping men and women lose fat, build muscle and transform their bodies.",
      confirm("Add a line or two in Dylan's own words: where he's based, his family and what drives him outside the gym."),
    ],
  },
  {
    eyebrow: "My background",
    title: "Where it started.",
    body: [
      confirm("Dylan's background in fitness — how he started training, how long he has been coaching, and any qualifications or certifications he holds. Please supply and confirm before publishing."),
    ],
  },
  {
    eyebrow: "Why transformation",
    title: "Why I do this.",
    body: [
      "A transformation is never just physical. When someone changes their body, they change how they carry themselves, how they show up for their family and what they believe they're capable of.",
      confirm("Dylan's personal reason for coaching body transformation — his own story, in his words."),
    ],
  },
  {
    eyebrow: "How I coach",
    title: "No extremes. No guesswork.",
    body: [
      "Real coaching means a plan built for you and honest feedback on how it's going. Before I take anyone on, I ask them one question: why do you want me as your coach? The answer tells me how to help.",
      "I don't believe in crash diets, punishing routines or one-size-fits-all programmes. I believe in structure, consistency and doing the basics brilliantly — for long enough to see real results.",
    ],
  },
  {
    eyebrow: "Training & nutrition",
    title: "Train with purpose. Eat with intent.",
    body: [
      "Training should be progressive and purposeful, with good form and a clear reason behind every session. Nutrition should fuel that training, fit your life and never feel like a punishment.",
      "Get those two right, stay consistent, and the results take care of themselves.",
    ],
  },
];

export const standards = {
  expect: [
    { title: "Show up", body: "Do the sessions. Turn up on the days you don't feel like it." },
    { title: "Be honest", body: "Tell me what's really happening — the good weeks and the bad." },
    { title: "Follow the plan", body: "Trust the process long enough for it to work." },
    { title: "Communicate", body: "Check in, ask questions and let me know when life changes." },
  ],
  support: [
    { title: "A plan built for you", body: "Training and nutrition designed around your goals and lifestyle." },
    { title: "Honest feedback", body: "Straight answers on your progress, form and habits." },
    { title: "Someone in your corner", body: "Support when it's hard, and a push when you need one." },
    { title: "Adjustments as you grow", body: "The plan evolves as you do, so progress keeps coming." },
  ],
  outcomes: ["Confident", "Consistent", "Capable"],
};

/** Instagram story highlights, as they appear on Dylan's profile. */
export const instagramHighlights = [
  { label: "Transformations", icon: "biceps" },
  { label: "Form fixer", icon: "disc" },
  { label: "Testimonials", icon: "handshake" },
  { label: "Nutrition", icon: "utensils" },
  { label: "Family", icon: "puzzle" },
  { label: "Info", icon: "info" },
] as const;

/**
 * Instagram preview grid. Swap these for screenshots or exports of Dylan's
 * best posts (square images work best) and set `href` to each post's URL.
 */
export const instagramPosts: Array<{ photo: Photo; caption: string; href?: string }> = [
  { photo: photos.pullup, caption: "Training" },
  { photo: photos.mealPlate, caption: "Nutrition" },
  { photo: photos.womanSquat, caption: "Form fixer" },
  { photo: photos.coachingSession, caption: "Coaching" },
  { photo: photos.kettlebell, caption: "Conditioning" },
  { photo: photos.gymRack, caption: "The work" },
];
