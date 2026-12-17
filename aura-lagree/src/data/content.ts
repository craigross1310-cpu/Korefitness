/**
 * Editorial content sourced from the studio: FAQ answers (auralagreestudio.co.uk/new-page),
 * verified client reviews (the Arketa reviews widget on the current home page),
 * instructors on the published schedule, and Instagram posts supplied by the client.
 */

export type Faq = { q: string; a: string[]; topic: "studio" | "method" | "booking" | "health" };

export const faqs: Faq[] = [
  {
    topic: "method",
    q: "What is Lagree?",
    a: [
      "Lagree is a high intensity, low impact muscular strength and endurance workout using body-building techniques and controlled resistance.",
      "Based on a specialist machine, the method has an emphasis on core strength, muscular endurance and full-body conditioning.",
    ],
  },
  {
    topic: "method",
    q: "Isn't it just reformer Pilates?",
    a: [
      "To some, Lagree may look like reformer Pilates, but it is very different. We use different equipment with stronger resistance, and we move with a different intention: our method is strength and endurance based, as opposed to mobility and rehabilitation.",
      "We use techniques based on body building, such as time under tension and progressive overload. The results you'll experience are similar to strength training in a gym with weights.",
    ],
  },
  {
    topic: "studio",
    q: "Where is the studio?",
    a: [
      "100 Carnegie Road, Hillington, Glasgow, G52 4JZ.",
      "Our main door faces directly on to Carnegie Road. There is plenty of on-street parking.",
    ],
  },
  {
    topic: "studio",
    q: "What do I need to bring?",
    a: [
      "Grip socks are essential for Lagree and you won't be able to take part in a class without them.",
      "You can buy them at the studio if you don't already have a pair: branded crew socks are £10 and unbranded ankle socks are £6.",
    ],
  },
  {
    topic: "health",
    q: "Who is Lagree for?",
    a: [
      "Lagree can be suitable for everyone, but bear in mind that it is an intense workout: expect your heart rate to rise to around 150bpm.",
      "It helps if you can already hold a plank and get into a lunge or a squat. Our experienced instructors offer hands-on corrections and are always observing to make sure you're using the correct form and alignment.",
    ],
  },
  {
    topic: "health",
    q: "Can I train with an injury?",
    a: [
      "Some injuries may stop you getting the most from Lagree, mainly shoulder or rotator cuff injuries, acute lower back pain, recent foot or toe injuries, and unhealed joint sprains.",
      "Please tell your instructor about any injuries, or message us if you're unsure whether you should attend. We can modify many of the moves, but some are unavoidable.",
    ],
  },
  {
    topic: "health",
    q: "What if I'm pregnant?",
    a: [
      "Always tell your instructor if you are pregnant. If you're in your 2nd or 3rd trimester, please seek advice and obtain sign-off from your doctor.",
      "It is not recommended to try Lagree as a new form of exercise during pregnancy.",
    ],
  },
  {
    topic: "booking",
    q: "What is your cancellation policy?",
    a: [
      "Please cancel at least 12 hours before your class is scheduled to start, and the credit goes back to your account.",
      "Cancellations within 12 hours forfeit the credit for those on credit-based memberships and class packs. Those on unlimited intro offers are charged a £5 fee. No-shows are charged a £10 penalty fee as well as forfeiting the credit.",
    ],
  },
  {
    topic: "booking",
    q: "What if I'm late?",
    a: [
      "Because Lagree is a continuous 45-minute class, we can't accept latecomers under any circumstances. The studio door is locked once class begins to avoid disturbances.",
      "Please arrive at least 10 minutes before your class is due to begin.",
    ],
  },
  {
    topic: "booking",
    q: "How does the waitlist work?",
    a: [
      "If you're on the waitlist, you'll receive an email when there's a cancellation. Everyone on the waitlist then has an equal chance to book that space.",
      "We'll never automatically add you to a class and charge you.",
    ],
  },
  {
    topic: "booking",
    q: "What is the minimum age?",
    a: ["You must be 18 or over. Individuals aged 16 and 17 may use the studio with written consent from a parent or guardian."],
  },
  {
    topic: "studio",
    q: "Do you have changing facilities and showers?",
    a: [
      "We have two modern, new changing rooms with showers and hairdryers, plus two toilets. Both are mixed gender.",
      "There are also lockers to store your belongings securely.",
    ],
  },
];

/** Membership and credit questions, answered from the studio's published pricing terms. */
export const pricingFaqs: Faq[] = [
  {
    topic: "booking",
    q: "Which option should I choose for my first class?",
    a: [
      "The Starter Trial (3 classes for £45) is designed for people new to Lagree. Use it within 3 weeks and pair it with Foundations classes to learn the method.",
      "Prefer to try a single session first? A Single Class is £25 and lasts one month.",
    ],
  },
  {
    topic: "booking",
    q: "How do memberships work?",
    a: [
      "Memberships give you a set number of class credits each month (4, 8 or 12), or unlimited classes. They have a 3-month minimum commitment and are billed monthly from the purchase date.",
      "After the initial three months, you can cancel with 14 days' notice before your next billing date.",
    ],
  },
  {
    topic: "booking",
    q: "What happens to credits I don't use?",
    a: [
      "Members who can't use their credits in a given month can email the studio to roll them over.",
      "Class packs have their own expiry: a Single Class expires after one month, the 3 Class Pack must be used within one month, and the Starter Trial within 3 weeks.",
    ],
  },
  {
    topic: "booking",
    q: "Can I bring a friend?",
    a: ["Every membership includes one free guest pass per billing cycle."],
  },
  {
    topic: "booking",
    q: "How far ahead can I book?",
    a: ["Members get priority booking up to 3 weeks ahead, so you don't miss your favourite class."],
  },
  {
    topic: "booking",
    q: "What if I need to cancel a class?",
    a: [
      "Cancel 12 hours or more before class and the credit is returned to your account with no fee.",
      "Within 12 hours the credit is forfeited (or a £5 fee applies on unlimited intro offers). No-shows are charged £10 and the credit is forfeited.",
    ],
  },
];

export type Testimonial = { name: string; date: string; quote: string; highlight: string };

/** Verified-buyer reviews from the studio's Arketa reviews widget (5.0 average). */
export const testimonials: Testimonial[] = [
  {
    name: "Lauren",
    date: "14 Jan 2026",
    highlight: "I've never experienced a workout like it.",
    quote:
      "This was my first ever Lagree class and I can honestly say I've never experienced a workout like it! There isn't a single muscle in my body that wasn't worked last night. Sara was a great instructor. She explained the equipment & exercises so clearly and offered some great hands-on adjustments. 100% will be back.",
  },
  {
    name: "Caroline",
    date: "28 Mar 2026",
    highlight: "One of the best things I've added into my routine.",
    quote:
      "The workouts are challenging mentally as well as physically and I've already noticed improvements in my strength and endurance. The instructors are incredible! Super supportive, motivating, and genuinely invested in helping you improve, no matter your level. It's a real love/hate relationship with the workouts… but mostly love!",
  },
  {
    name: "Jon",
    date: "21 Feb 2026",
    highlight: "Lagree is like nothing I've done before.",
    quote:
      "As someone getting back into exercising I was nervous but absolutely no need to be. It's hard yes but the feeling you get afterwards is amazing! You keep wanting to go back for more!",
  },
  {
    name: "Katey",
    date: "10 Feb 2026",
    highlight: "Everyone was so warm and welcoming.",
    quote:
      "I was quite nervous before my first class but everyone was so warm and welcoming and made me feel really comfortable in the studio. I've now been to four Lagree classes and am still loving it. Would 100% recommend to anyone looking for a challenge!",
  },
  {
    name: "Heather",
    date: "07 Feb 2026",
    highlight: "Totally recommend for a full-body workout challenge.",
    quote:
      "The class and facilities are excellent. Laura's delivery, pace and expertise supports us all achieve our best, regardless of experience.",
  },
  {
    name: "Natasha",
    date: "26 Jan 2026",
    highlight: "Absolutely gorgeous studio.",
    quote:
      "Absolutely gorgeous studio, with lots of free parking nearby. Class was really good working on slower intense movement. Would highly recommend.",
  },
  {
    name: "Jessica",
    date: "08 Feb 2026",
    highlight: "Aura is a beautiful studio.",
    quote:
      "Laura was welcoming, showed us how to use the machines properly, ensured everyone was welcomed whether first time or returning and delivered a great class. She was clear in her instructions and altered our movements if we were doing things a little wrong.",
  },
  {
    name: "Jouri",
    date: "05 Mar 2026",
    highlight: "Wonderful, in its ambiance and its music.",
    quote:
      "Class was wonderful! Our instructor Nikki was very helpful and motivational. She lifted us up and always wanted us to work our hardest but made us comfortable enough to take a break when needed as beginners. The room itself was amazing in its ambiance and music.",
  },
  {
    name: "Lucy",
    date: "14 Jan 2026",
    highlight: "I still have the shakes!",
    quote:
      "I went to my first Lagree class at Aura Lagree and I still have the shakes! The instructors were lovely and more than helpful, guiding us through all the movements, and the class was a great workout. I will definitely be back!",
  },
];

export const reviewStats = { average: "5.0", count: "10+", source: "Verified reviews on Arketa" } as const;

/** Instructors listed on the published schedule (names only, as published). */
export const team = ["Caitlyn", "Cara", "Jay Reilly", "Jenna", "Laura", "Lauren", "Nikki", "Remy"] as const;

export type GalleryItem = { src: string; alt: string; caption?: string; w: number; h: number };

/** Studio photography and Instagram posts (supplied by the client / published by the studio). */
export const gallery: GalleryItem[] = [
  { src: "/images/ig-why-lagree.jpg", alt: "Instructor stepping onto a Megaformer beneath the Aura Lagree wall lettering, with the caption Why Lagree?", caption: "Why Lagree? Because it proves just how powerful slow movement can be.", w: 1320, h: 1634 },
  { src: "/images/class-in-session.jpg", alt: "A full class mid-workout on the Megaformers", w: 1179, h: 1555 },
  { src: "/images/reserved.jpg", alt: "A Reserved sign resting on a Megaformer carriage", caption: "We've reserved a bed for you this week at Aura.", w: 1320, h: 1641 },
  { src: "/images/ig-class-types.jpg", alt: "Instagram post: Class Types. Each of our classes follow the official Lagree methodology.", w: 1168, h: 1462 },
  { src: "/images/lunge-portrait.jpg", alt: "A client holding a lunge on the Megaformer", w: 1179, h: 2556 },
  { src: "/images/studio-wide.jpg", alt: "The studio floor with a row of Megaformers under warm wall lights", w: 1920, h: 1440 },
  { src: "/images/ig-abs-glutes.jpg", alt: "Instagram post describing the Abs and Glutes class", w: 1168, h: 1462 },
  { src: "/images/ig-foundations.jpg", alt: "Instagram post describing the Foundations class", w: 1168, h: 1462 },
];
