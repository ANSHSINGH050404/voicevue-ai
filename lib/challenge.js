/**
 * 7-day interview streak challenge definitions.
 */
export const CHALLENGE_DAYS = [
  {
    day: 1,
    title: "Warm-up intro",
    description: "Practice introducing yourself and your background clearly.",
    slug: "sde-frontend",
    focus: "Clarity & confidence",
  },
  {
    day: 2,
    title: "Behavioral STAR",
    description: "Answer behavioral questions with Situation-Task-Action-Result.",
    slug: "hr-behavioral",
    focus: "Structure",
  },
  {
    day: 3,
    title: "Technical depth",
    description: "Go deeper on technical trade-offs for your target role.",
    slug: "backend-sde",
    focus: "Technical depth",
  },
  {
    day: 4,
    title: "Problem solving",
    description: "Walk through debugging and problem-solving out loud.",
    slug: "problem-solving",
    focus: "Problem solving",
  },
  {
    day: 5,
    title: "Product / business sense",
    description: "Prioritization and metrics thinking under interview pressure.",
    slug: "product-manager",
    focus: "Product sense",
  },
  {
    day: 6,
    title: "Pressure round",
    description: "System design lite — structure ambiguous questions fast.",
    slug: "system-design",
    focus: "Structure under pressure",
  },
  {
    day: 7,
    title: "Final mock",
    description: "Full mixed mock. Aim to beat your average score.",
    slug: "campus-placement",
    focus: "Overall performance",
  },
];

export function getChallengeDay(dayNumber) {
  return CHALLENGE_DAYS.find((d) => d.day === dayNumber) || null;
}
