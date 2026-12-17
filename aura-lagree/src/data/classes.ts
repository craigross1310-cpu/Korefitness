/**
 * Class types currently on the studio's published schedule (Arketa, weeks of
 * 30 Nov – 17 Jan reviewed). Descriptions are the studio's own wording from
 * Arketa and their Instagram "Class Types" carousel, lightly edited for length.
 */

export type ClassLevel = "New to Lagree" | "Some experience" | "All levels";

export type ClassType = {
  slug: string;
  name: string;
  /** Names that appear on the booking schedule for this class. */
  scheduleNames: string[];
  kicker: string;
  level: ClassLevel;
  levelNote: string;
  duration: number;
  summary: string;
  description: string[];
  expect: string[];
  suitedTo: string[];
  focus: string[];
  image: string;
  imageAlt: string;
  /** Text taken directly from the studio, shown as a pull-quote. */
  quote?: string;
};

export const classes: ClassType[] = [
  {
    slug: "foundations",
    name: "Foundations",
    scheduleNames: ["Lagree Fitness: Foundations", "Lagree Fitness: Foundations AM"],
    kicker: "Start here",
    level: "New to Lagree",
    levelNote: "Designed for true beginners and anyone refining technique.",
    duration: 45,
    summary:
      "The method's key movements, with slower transitions and extra guidance.",
    description: [
      "Designed for those new to Lagree or looking to refine foundational technique, this 45-minute class introduces you to the method's key movements with slower transition times and extra guidance.",
      "You'll learn proper form, machine setup and safe transitions while still getting an intense, effective, full-body workout.",
    ],
    expect: [
      "Slower transitions between movements",
      "Machine setup, step by step",
      "Supportive coaching, clear cues and form corrections",
      "A genuinely intense full-body workout",
    ],
    suitedTo: [
      "Your very first Lagree class",
      "Building confidence before mixed-level classes",
      "Returning members polishing their form",
    ],
    focus: ["Form", "Setup", "Transitions", "Full body"],
    image: "/images/lunge-portrait.jpg",
    imageAlt: "A client holding a deep lunge on the Megaformer in front of the Aura Lagree wall lettering",
    quote: "Perfect for true beginners or anyone wanting to build confidence before joining mixed-level classes.",
  },
  {
    slug: "full-body",
    name: "Full Body",
    scheduleNames: ["Lagree Fitness: Full Body", "Lagree Fitness - Full Body", "Lagree Fitness: Full Body AM"],
    kicker: "The classic",
    level: "Some experience",
    levelNote: "We recommend at least one Foundations class first.",
    duration: 45,
    summary: "The classic Lagree class, and the ultimate core burner.",
    description: [
      "Designed to strengthen and tone the body quickly and safely, this full-body workout targets your entire body and it's the ultimate core burner.",
      "A high intensity, low impact, strength and endurance workout which will help you achieve muscle definition, burn calories and build strength.",
    ],
    expect: [
      "Continuous, slow and controlled work",
      "Every major muscle group in one session",
      "Core engaged from start to finish",
      "The signature Lagree shake",
    ],
    suitedTo: [
      "Anyone who has completed a Foundations class",
      "People with moderate experience in other training",
      "Regulars building a weekly routine",
    ],
    focus: ["Strength", "Endurance", "Core", "Definition"],
    image: "/images/class-in-session.jpg",
    imageAlt: "A full Aura Lagree class working through a core sequence on the Megaformers",
    quote: "The classic Lagree class.",
  },
  {
    slug: "abs-and-glutes",
    name: "Abs & Glutes",
    scheduleNames: ["Lagree Fitness: Abs & Glutes"],
    kicker: "The ultimate glute burner",
    level: "Some experience",
    levelNote: "We recommend at least one Foundations class first.",
    duration: 45,
    summary: "Classic Lagree with a focus on the lower body and centre.",
    description: [
      "You guessed it: classic Lagree fitness with a focus on glutes, quads and hamstrings, plus centre abs and obliques, in a 45-minute session.",
    ],
    expect: [
      "Glutes, quads and hamstrings under tension",
      "Centre abs and obliques",
      "Lower-body work that you'll feel tomorrow",
    ],
    suitedTo: [
      "Anyone who has completed a Foundations class",
      "Moderate experience in other forms of exercise",
    ],
    focus: ["Glutes", "Quads", "Hamstrings", "Abs & obliques"],
    image: "/images/reserved.jpg",
    imageAlt: "A Megaformer at Aura Lagree with a Reserved sign on the carriage",
    quote: "The ultimate glute burner.",
  },
  {
    slug: "arms-and-abs",
    name: "Arms & Abs",
    scheduleNames: ["Lagree Fitness: Arms & Abs"],
    kicker: "Upper body & centre",
    level: "Some experience",
    levelNote: "Ask the studio if you're unsure which class to start with.",
    duration: 45,
    summary: "A 45-minute Lagree class with the emphasis on arms and abs.",
    description: [
      "A regular evening fixture on the timetable: the same slow, controlled Lagree method, with the emphasis on the arms and the core.",
    ],
    expect: [
      "Upper-body work under constant tension",
      "Core engaged throughout",
      "The same 45-minute continuous format",
    ],
    suitedTo: ["Members who know their way around the Megaformer"],
    focus: ["Arms", "Shoulders", "Abs"],
    image: "/images/studio-wide.jpg",
    imageAlt: "The Aura Lagree studio floor lined with Megaformer machines under warm wall lights",
  },
];

export const classBySlug = (slug: string) => classes.find((c) => c.slug === slug);

/** Map a raw schedule class name to one of our class types. */
export function classForScheduleName(name: string): ClassType | undefined {
  return classes.find((c) => c.scheduleNames.includes(name));
}
