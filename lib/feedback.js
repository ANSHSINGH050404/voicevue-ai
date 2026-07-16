import { GoogleGenerativeAI } from "@google/generative-ai";

const FEEDBACK_PROMPT = `You are an expert interview coach. Score a mock interview and return ONLY valid JSON (no markdown, no code fences).

Job position: {{jobPosition}}
Interview type: {{type}}
Duration (seconds): {{durationSeconds}}
Candidate name: {{candidateName}}

Questions that were planned:
{{questions}}

Transcript (may be partial or empty if voice capture failed):
{{transcript}}

Return this exact JSON shape:
{
  "overall": 0-100 integer,
  "subscores": {
    "clarity": 0-100,
    "structure": 0-100,
    "confidence": 0-100,
    "technical": 0-100
  },
  "summary": "2-3 sentence overall assessment",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"],
  "nextSteps": ["actionable practice tip 1", "tip 2"]
}

Scoring rules:
- Be fair but realistic for a mock interview.
- If transcript is empty/short, score conservatively (55-72 range) based on role difficulty and give generic but useful coaching for that role.
- overall should roughly match the average of subscores.
- Keep each strength/improvement under 120 characters.
- Do not invent specific claims about what the candidate said if transcript is empty.`;

function extractJson(text) {
  if (!text) return null;
  const cleaned = text
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function clampScore(n, fallback = 65) {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function fallbackScorecard({ jobPosition, durationSeconds }) {
  const base = durationSeconds >= 120 ? 68 : 60;
  return {
    overall: base,
    subscores: {
      clarity: base,
      structure: base - 2,
      confidence: base + 2,
      technical: base - 4,
    },
    summary: `Solid start on the ${jobPosition || "role"} mock. Keep practicing structured answers and concrete examples to raise your score.`,
    strengths: [
      "Showed up and completed a full mock session",
      "Engaged with a realistic interview format",
      "Building interview stamina through practice",
    ],
    improvements: [
      "Use STAR (Situation, Task, Action, Result) for behavioral answers",
      "Add more specific metrics and outcomes",
      "Practice concise openings in the first 30 seconds",
    ],
    nextSteps: [
      `Run another ${jobPosition || "role"} mock and aim for clearer structure`,
      "Record yourself and cut filler words",
      "Share your scorecard and retry the same template in 48 hours",
    ],
  };
}

function normalizeScorecard(raw, meta) {
  if (!raw || typeof raw !== "object") {
    return fallbackScorecard(meta);
  }

  const subscores = {
    clarity: clampScore(raw.subscores?.clarity, 65),
    structure: clampScore(raw.subscores?.structure, 65),
    confidence: clampScore(raw.subscores?.confidence, 65),
    technical: clampScore(raw.subscores?.technical, 65),
  };

  const avg = Math.round(
    (subscores.clarity +
      subscores.structure +
      subscores.confidence +
      subscores.technical) /
      4,
  );

  return {
    overall: clampScore(raw.overall, avg),
    subscores,
    summary:
      typeof raw.summary === "string" && raw.summary.trim()
        ? raw.summary.trim()
        : fallbackScorecard(meta).summary,
    strengths: Array.isArray(raw.strengths)
      ? raw.strengths.map(String).slice(0, 5)
      : fallbackScorecard(meta).strengths,
    improvements: Array.isArray(raw.improvements)
      ? raw.improvements.map(String).slice(0, 5)
      : fallbackScorecard(meta).improvements,
    nextSteps: Array.isArray(raw.nextSteps)
      ? raw.nextSteps.map(String).slice(0, 5)
      : fallbackScorecard(meta).nextSteps,
  };
}

/**
 * Generate an interview scorecard with Gemini (falls back if AI unavailable).
 */
export async function generateScorecard({
  jobPosition,
  type,
  durationSeconds,
  candidateName,
  questions = [],
  transcript = [],
}) {
  const meta = { jobPosition, durationSeconds };

  if (!process.env.GOOGLE_API_KEY) {
    return fallbackScorecard(meta);
  }

  const questionsText =
    questions.length > 0
      ? questions
          .map((q, i) => `${i + 1}. ${typeof q === "string" ? q : q.question}`)
          .join("\n")
      : "(no questions listed)";

  const transcriptText =
    transcript.length > 0
      ? transcript
          .map((m) => `${m.role || "speaker"}: ${m.content || m.text || ""}`)
          .join("\n")
          .slice(0, 12000)
      : "(no transcript captured)";

  const prompt = FEEDBACK_PROMPT.replace("{{jobPosition}}", jobPosition || "Interview")
    .replace("{{type}}", type || "Technical")
    .replace("{{durationSeconds}}", String(durationSeconds || 0))
    .replace("{{candidateName}}", candidateName || "Candidate")
    .replace("{{questions}}", questionsText)
    .replace("{{transcript}}", transcriptText);

  try {
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = extractJson(text);
    return normalizeScorecard(parsed, meta);
  } catch (error) {
    console.error("Scorecard generation failed:", error);
    return fallbackScorecard(meta);
  }
}
