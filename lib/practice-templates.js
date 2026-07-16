/**
 * Guest free-mock templates (no login required).
 * Fixed interview_ids so links stay stable for sharing/SEO.
 */
export const PRACTICE_TEMPLATES = {
  "sde-frontend": {
    interview_id: "practice-sde-frontend",
    slug: "sde-frontend",
    title: "Frontend SDE Mock",
    jobPosition: "Frontend Software Engineer",
    jobDescription:
      "React, JavaScript/TypeScript, HTML/CSS, performance, and system design basics for a mid-level frontend role. Focus on practical coding judgment and clear communication.",
    duration: "10",
    type: "Technical",
    badge: "Most popular",
    gradient: "from-blue-500 to-cyan-500",
    questionList: [
      {
        question:
          "Tell me about a complex UI you built recently. What were the hardest parts?",
        type: "Experience",
      },
      {
        question:
          "How do you decide when to use useMemo, useCallback, or React.memo?",
        type: "Technical",
      },
      {
        question:
          "A page loads slowly in production. How would you debug and fix it?",
        type: "Problem Solving",
      },
      {
        question:
          "Explain how you would design a reusable component library for a growing team.",
        type: "Technical",
      },
      {
        question:
          "Describe a time you disagreed with a designer or PM. How did you resolve it?",
        type: "Behavioral",
      },
    ],
  },
  "backend-sde": {
    interview_id: "practice-backend-sde",
    slug: "backend-sde",
    title: "Backend SDE Mock",
    jobPosition: "Backend Software Engineer",
    jobDescription:
      "APIs, databases, scalability, and reliability for a backend engineer. Expect practical system thinking and trade-off discussion.",
    duration: "10",
    type: "Technical",
    badge: "High demand",
    gradient: "from-purple-500 to-pink-500",
    questionList: [
      {
        question:
          "Walk me through how you design a REST API for a new product feature.",
        type: "Technical",
      },
      {
        question:
          "How do you choose between SQL and NoSQL for a new service?",
        type: "Problem Solving",
      },
      {
        question:
          "Your API latency spiked in production. How do you investigate?",
        type: "Problem Solving",
      },
      {
        question:
          "Explain database indexing and when indexes can hurt performance.",
        type: "Technical",
      },
      {
        question:
          "Tell me about a production incident you handled. What did you learn?",
        type: "Behavioral",
      },
    ],
  },
  "product-manager": {
    interview_id: "practice-product-manager",
    slug: "product-manager",
    title: "Product Manager Mock",
    jobPosition: "Product Manager",
    jobDescription:
      "Product sense, prioritization, metrics, and stakeholder communication for an associate/mid PM role.",
    duration: "10",
    type: "Behavioral",
    badge: "Great for switchers",
    gradient: "from-green-500 to-emerald-500",
    questionList: [
      {
        question:
          "How would you prioritize features for a mobile app with limited engineering capacity?",
        type: "Problem Solving",
      },
      {
        question:
          "Pick a product you use daily. What would you improve and why?",
        type: "Experience",
      },
      {
        question:
          "How do you define success metrics for a new feature launch?",
        type: "Technical",
      },
      {
        question:
          "Tell me about a time you had to say no to a stakeholder request.",
        type: "Behavioral",
      },
      {
        question:
          "How would you investigate a sudden drop in user retention?",
        type: "Problem Solving",
      },
    ],
  },
};

export function getPracticeTemplate(slug) {
  return PRACTICE_TEMPLATES[slug] || null;
}

export function listPracticeTemplates() {
  return Object.values(PRACTICE_TEMPLATES);
}
