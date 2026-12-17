/**
 * =============================================================================
 *  APPLICATION FORM QUESTIONS
 * =============================================================================
 *  The forms on /apply are designed to match the site, but every answer is
 *  posted straight into Dylan's existing Google Forms, so responses still
 *  arrive in his Google account exactly as before.
 *
 *  Each question is linked to its Google Form question by `entry`, Google's
 *  internal question ID. Both of Dylan's forms use the same IDs.
 *
 *  ⚠︎ If Dylan adds, removes or edits a question in Google Forms, update this
 *  file to match, or submissions may be rejected. Run
 *      node scripts/print-google-form.mjs <form url>
 *  to list a form's current question IDs and options.
 * =============================================================================
 */
import type { FormKey } from "./site";

export type Question = {
  name: string;
  /** Google Forms question ID (sent as entry.<id>). */
  entry: string;
  label: string;
  type: "text" | "email" | "tel" | "number" | "textarea" | "choice";
  required: boolean;
  /** For "choice" questions: values must match the Google Form exactly. */
  options?: { value: string; label: string; hint?: string }[];
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
  /** Only shown when another question has a given answer. */
  showIf?: { name: string; equals: string };
  /** Half width on larger screens. */
  half?: boolean;
};

export type Step = { title: string; intro: string; questions: Question[] };

const investOptions = [
  { value: "Yes - I'm ready to invest if we're a good fit", label: "Yes", hint: "I'm ready to invest if we're a good fit" },
  { value: "Possibly - I'd like to learn more first", label: "Possibly", hint: "I'd like to learn more first" },
  { value: "No - I'm just looking for information", label: "Not yet", hint: "I'm just looking for information" },
];

function steps(experienceLabel: string): Step[] {
  return [
    {
      title: "About you",
      intro: "A few details so Dylan knows who he's talking to and how to reach you.",
      questions: [
        { name: "fullName", entry: "1597787874", label: "Full name", type: "text", required: true, autoComplete: "name", placeholder: "Your name", half: true },
        { name: "age", entry: "876715879", label: "Age", type: "number", required: true, placeholder: "e.g. 32", half: true },
        { name: "email", entry: "1823844597", label: "Email address", type: "email", required: true, autoComplete: "email", placeholder: "you@example.com", half: true },
        { name: "phone", entry: "1835012693", label: "Phone number / WhatsApp", type: "tel", required: true, autoComplete: "tel", placeholder: "07…", half: true },
        { name: "instagram", entry: "1878716193", label: "Instagram handle", type: "text", required: true, placeholder: "@yourhandle", autoComplete: "off" },
      ],
    },
    {
      title: "Your goals",
      intro: "Be as specific as you like. The more Dylan knows, the more useful the first conversation will be.",
      questions: [
        {
          name: "goal",
          entry: "1704113019",
          label: "What would you most like to achieve over the next 3–6 months?",
          type: "textarea",
          required: true,
          placeholder: "e.g. Lose a stone, feel confident on holiday, get stronger…",
        },
        {
          name: "obstacle",
          entry: "355968132",
          label: "What's currently stopping you from achieving that on your own?",
          type: "textarea",
          required: true,
          placeholder: "Time, consistency, knowing what to eat…",
        },
      ],
    },
    {
      title: "Your experience",
      intro: "No right or wrong answers — this just helps Dylan understand where you're starting from.",
      questions: [
        {
          name: "workedBefore",
          entry: "2047437955",
          label: experienceLabel,
          type: "choice",
          required: true,
          options: [
            { value: "Yes", label: "Yes" },
            { value: "No", label: "No" },
          ],
        },
        {
          name: "experience",
          entry: "1655461548",
          label: "What did you like or dislike about the experience?",
          type: "textarea",
          required: false,
          hint: "Optional",
          showIf: { name: "workedBefore", equals: "Yes" },
        },
        {
          name: "whyDylan",
          entry: "1956652402",
          label: "Why are you interested in working with Dylan specifically?",
          type: "textarea",
          required: true,
        },
      ],
    },
    {
      title: "Next steps",
      intro: "Last two questions, then your answers go straight to Dylan.",
      questions: [
        {
          name: "invest",
          entry: "796171126",
          label: "Are you in a position to invest in your goals right now?",
          type: "choice",
          required: true,
          options: investOptions,
        },
        {
          name: "heardFrom",
          entry: "1073655886",
          label: "Where did you hear about Dylan?",
          type: "text",
          required: true,
          placeholder: "Instagram, a friend, Google…",
        },
      ],
    },
  ];
}

export const applicationSteps: Record<FormKey, Step[]> = {
  personalTraining: steps("Have you worked with a personal trainer before?"),
  enquiry: steps("Have you worked with an online coach before?"),
};

export function allQuestions(form: FormKey) {
  return applicationSteps[form].flatMap((s) => s.questions);
}

/** Whether a question applies, given the answers so far. */
export function isVisible(q: Question, answers: Record<string, string>) {
  return !q.showIf || answers[q.showIf.name] === q.showIf.equals;
}

export const limits = { text: 200, textarea: 3000 } as const;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Shared by the browser and the server. Returns an error message, or null. */
export function validate(q: Question, raw: string | undefined): string | null {
  const value = (raw ?? "").trim();
  if (!value) return q.required ? "Please answer this question." : null;
  const max = q.type === "textarea" ? limits.textarea : limits.text;
  if (value.length > max) return `Please keep this under ${max} characters.`;
  if (q.type === "email" && !emailPattern.test(value)) return "Please enter a valid email address.";
  if (q.type === "number" && !/^\d{1,3}$/.test(value)) return "Please enter your age in years.";
  if (q.type === "tel" && value.replace(/[^\d]/g, "").length < 7) return "Please enter a valid phone number.";
  if (q.type === "choice" && !q.options?.some((o) => o.value === value)) return "Please choose an option.";
  return null;
}
