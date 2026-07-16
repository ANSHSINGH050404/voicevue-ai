/**
 * Public practice templates (guest + SEO library).
 * Fixed interview_ids so links stay stable for sharing/SEO.
 */

function q(question, type) {
  return { question, type };
}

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
    category: "Engineering",
    badge: "Most popular",
    gradient: "from-blue-500 to-cyan-500",
    seoTitle: "Frontend Developer Mock Interview Practice | VoiceVue AI",
    seoDescription:
      "Free AI voice mock interview for Frontend / React engineers. Practice real questions and get a shareable scorecard.",
    tips: [
      "Mention specific frameworks and trade-offs, not just tool names",
      "Use a real project example for performance debugging",
      "Keep answers under 2 minutes unless asked to go deeper",
    ],
    questionList: [
      q("Tell me about a complex UI you built recently. What were the hardest parts?", "Experience"),
      q("How do you decide when to use useMemo, useCallback, or React.memo?", "Technical"),
      q("A page loads slowly in production. How would you debug and fix it?", "Problem Solving"),
      q("Explain how you would design a reusable component library for a growing team.", "Technical"),
      q("Describe a time you disagreed with a designer or PM. How did you resolve it?", "Behavioral"),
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
    category: "Engineering",
    badge: "High demand",
    gradient: "from-purple-500 to-pink-500",
    seoTitle: "Backend Engineer Mock Interview Practice | VoiceVue AI",
    seoDescription:
      "Practice backend interview questions on APIs, databases, and production debugging with an AI interviewer.",
    tips: [
      "State assumptions before designing an API",
      "Talk about failure modes and monitoring",
      "Prefer concrete examples from production work",
    ],
    questionList: [
      q("Walk me through how you design a REST API for a new product feature.", "Technical"),
      q("How do you choose between SQL and NoSQL for a new service?", "Problem Solving"),
      q("Your API latency spiked in production. How do you investigate?", "Problem Solving"),
      q("Explain database indexing and when indexes can hurt performance.", "Technical"),
      q("Tell me about a production incident you handled. What did you learn?", "Behavioral"),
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
    category: "Product",
    badge: "Great for switchers",
    gradient: "from-green-500 to-emerald-500",
    seoTitle: "Product Manager Mock Interview Practice | VoiceVue AI",
    seoDescription:
      "Free PM mock interview: prioritization, metrics, and stakeholder scenarios with AI feedback.",
    tips: [
      "Frame problems with users, goals, and constraints",
      "Name metrics before solutions",
      "Show how you say no with data",
    ],
    questionList: [
      q("How would you prioritize features for a mobile app with limited engineering capacity?", "Problem Solving"),
      q("Pick a product you use daily. What would you improve and why?", "Experience"),
      q("How do you define success metrics for a new feature launch?", "Technical"),
      q("Tell me about a time you had to say no to a stakeholder request.", "Behavioral"),
      q("How would you investigate a sudden drop in user retention?", "Problem Solving"),
    ],
  },
  "system-design": {
    interview_id: "practice-system-design",
    slug: "system-design",
    title: "System Design Lite",
    jobPosition: "Software Engineer (System Design)",
    jobDescription:
      "Junior/mid system design: clarify requirements, high-level architecture, data model, scaling basics, and trade-offs.",
    duration: "15",
    type: "Technical",
    category: "Engineering",
    badge: "New",
    gradient: "from-orange-500 to-red-500",
    seoTitle: "System Design Mock Interview Practice | VoiceVue AI",
    seoDescription:
      "Practice system design interview structure out loud with AI coaching and a scorecard.",
    tips: [
      "Clarify functional vs non-functional requirements first",
      "Draw the high-level flow before diving into storage",
      "Call out bottlenecks and how you would scale",
    ],
    questionList: [
      q("Design a URL shortener. What are the core components?", "Technical"),
      q("How would you handle 10x traffic growth on a read-heavy API?", "Problem Solving"),
      q("When would you add a cache, and what are the consistency risks?", "Technical"),
      q("Design a notification system for mobile and email.", "Technical"),
      q("Tell me about a design decision you regret and what you learned.", "Behavioral"),
    ],
  },
  "data-analyst": {
    interview_id: "practice-data-analyst",
    slug: "data-analyst",
    title: "Data Analyst Mock",
    jobPosition: "Data Analyst",
    jobDescription:
      "SQL thinking, metrics definition, dashboards, and communicating insights to non-technical stakeholders.",
    duration: "10",
    type: "Technical",
    category: "Data",
    badge: "Popular",
    gradient: "from-cyan-500 to-blue-600",
    seoTitle: "Data Analyst Mock Interview Practice | VoiceVue AI",
    seoDescription:
      "Practice data analyst interview questions on metrics, SQL reasoning, and stakeholder storytelling.",
    tips: [
      "Define the metric before querying mental models",
      "Explain insights in business language",
      "Call out data quality issues proactively",
    ],
    questionList: [
      q("How do you define and validate a north-star metric for a product?", "Technical"),
      q("Walk me through how you would investigate a drop in conversion rate.", "Problem Solving"),
      q("Explain the difference between correlation and causation with an example.", "Technical"),
      q("How do you communicate a messy data finding to leadership?", "Behavioral"),
      q("Describe a dashboard you built and how it changed a decision.", "Experience"),
    ],
  },
  "hr-behavioral": {
    interview_id: "practice-hr-behavioral",
    slug: "hr-behavioral",
    title: "HR & Behavioral Round",
    jobPosition: "General (Behavioral / HR)",
    jobDescription:
      "Campus and corporate HR-style behavioral interview: strengths, conflict, teamwork, and motivation.",
    duration: "10",
    type: "Behavioral",
    category: "Behavioral",
    badge: "Campus ready",
    gradient: "from-pink-500 to-rose-500",
    seoTitle: "HR Behavioral Mock Interview Practice | VoiceVue AI",
    seoDescription:
      "Practice HR and behavioral interview questions with STAR structure and AI feedback.",
    tips: [
      "Use STAR for every story",
      "End with what you learned",
      "Keep stories recent and specific",
    ],
    questionList: [
      q("Tell me about yourself and why you want this role.", "Experience"),
      q("Describe a conflict with a teammate and how you handled it.", "Behavioral"),
      q("What is your greatest strength and a real example of using it?", "Behavioral"),
      q("Tell me about a failure and what you changed afterward.", "Behavioral"),
      q("Where do you see yourself in 3 years?", "Experience"),
    ],
  },
  "campus-placement": {
    interview_id: "practice-campus-placement",
    slug: "campus-placement",
    title: "Campus Placement Mixed",
    jobPosition: "Campus Placement (Mixed)",
    jobDescription:
      "Mixed campus placement round: intro, aptitude-style reasoning, basics of CS, and HR close.",
    duration: "12",
    type: "Technical",
    category: "Campus",
    badge: "Batch favorite",
    gradient: "from-violet-500 to-indigo-500",
    seoTitle: "Campus Placement Mock Interview Practice | VoiceVue AI",
    seoDescription:
      "Free campus placement mock interview — intro, technical basics, and HR questions with AI scoring.",
    tips: [
      "Prepare a 60-second intro",
      "Be honest about gaps, show learning speed",
      "Ask a thoughtful question at the end",
    ],
    questionList: [
      q("Introduce yourself and your academic projects in under two minutes.", "Experience"),
      q("Explain OOP concepts with a real project example.", "Technical"),
      q("How would you find a duplicate in an array? Talk through your approach.", "Problem Solving"),
      q("Why should we hire you over other campus candidates?", "Behavioral"),
      q("Tell me about a time you learned something quickly under a deadline.", "Behavioral"),
    ],
  },
  "amazon-leadership": {
    interview_id: "practice-amazon-leadership",
    slug: "amazon-leadership",
    title: "Amazon-style Leadership",
    jobPosition: "SDE (Leadership Principles)",
    jobDescription:
      "Behavioral interview inspired by ownership, customer obsession, and deliver results. Not affiliated with Amazon.",
    duration: "12",
    type: "Behavioral",
    category: "Company-style",
    badge: "Leadership",
    gradient: "from-amber-500 to-orange-600",
    seoTitle: "Amazon-style Leadership Principles Mock Interview | VoiceVue AI",
    seoDescription:
      "Practice ownership and customer-obsession style behavioral questions with AI scorecard feedback.",
    tips: [
      "Lead with the customer or business impact",
      "Quantify results when possible",
      "Show ownership of both success and failure",
    ],
    questionList: [
      q("Tell me about a time you took ownership of a problem outside your job description.", "Behavioral"),
      q("Describe a decision you made with incomplete data.", "Behavioral"),
      q("Give an example of disagreeing and committing.", "Behavioral"),
      q("Tell me about delivering results under a tight deadline.", "Behavioral"),
      q("When did you invent and simplify a process for your team?", "Experience"),
    ],
  },
};

export function getPracticeTemplate(slug) {
  return PRACTICE_TEMPLATES[slug] || null;
}

export function listPracticeTemplates() {
  return Object.values(PRACTICE_TEMPLATES);
}

export function listPracticeCategories() {
  const cats = new Set(listPracticeTemplates().map((t) => t.category || "Other"));
  return Array.from(cats).sort();
}
