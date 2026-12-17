/**
 * =============================================================================
 *  TRANSFORMATIONS
 * =============================================================================
 *  To add a real client:
 *   1. Put their photos in /public/images/transformations/ (portrait 4:5 works
 *      best; take before and after from the same angle, distance and light).
 *   2. Copy the template at the bottom of this file into the list below.
 *   3. Fill in only what the client has approved for publication, and set
 *      `sample: false`.
 *
 *  Sample entries (`sample: true`) show the layout with neutral placeholder
 *  artwork. They contain no names, results or quotes, and are labelled as
 *  samples on the site. Remove them once real transformations are added.
 * =============================================================================
 */

export type TransformationGoal = "Fat loss" | "Muscle building" | "Body recomposition";

export type Transformation = {
  id: string;
  /** Layout example only — renders placeholder artwork and a "sample" label. */
  sample: boolean;
  /** Client's first name or initials, only with their permission. */
  name?: string;
  goal: TransformationGoal;
  /** e.g. "16 weeks" — only if accurate and approved. */
  duration?: string;
  /** Verified, approved highlights only, e.g. "Dropped two dress sizes". */
  results?: string[];
  /** A short story or approved quote from the client. */
  story?: string;
  /** Coaching option the client used, e.g. "Online Coaching". */
  programme?: string;
  before?: { src: string; alt: string };
  after?: { src: string; alt: string };
};

export const goals: TransformationGoal[] = ["Fat loss", "Muscle building", "Body recomposition"];

export const transformations: Transformation[] = [
  { id: "sample-01", sample: true, goal: "Fat loss" },
  { id: "sample-02", sample: true, goal: "Muscle building" },
  { id: "sample-03", sample: true, goal: "Body recomposition" },
  { id: "sample-04", sample: true, goal: "Fat loss" },
  { id: "sample-05", sample: true, goal: "Muscle building" },
  { id: "sample-06", sample: true, goal: "Body recomposition" },
];

/*
  TEMPLATE — copy into the list above:

  {
    id: "client-first-name",
    sample: false,
    name: "First name",
    goal: "Fat loss",
    duration: "12 weeks",
    programme: "Online Coaching",
    results: ["Approved result one", "Approved result two"],
    story: "Approved words from the client about their experience.",
    before: { src: "/images/transformations/name-before.jpg", alt: "First name before coaching, front view" },
    after: { src: "/images/transformations/name-after.jpg", alt: "First name after 12 weeks of coaching, front view" },
  },
*/
