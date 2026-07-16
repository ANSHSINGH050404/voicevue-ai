import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/mongodb";
import { generateScorecard } from "@/lib/feedback";
import { attemptSchema, validate } from "@/lib/validations";
import { toApiError } from "@/lib/api-errors";
import { getPracticeTemplate } from "@/lib/practice-templates";

export async function POST(request) {
  try {
    const body = await request.json();
    const validation = validate(attemptSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.errors },
        { status: 400 },
      );
    }

    const {
      interview_id,
      candidateName = "Candidate",
      durationSeconds = 0,
      transcript = [],
      isGuest = false,
    } = validation.data;

    const db = await getDb();
    let interview = await db.collection("interviews").findOne({ interview_id });

    // Allow practice template IDs even if not yet seeded
    if (!interview && interview_id.startsWith("practice-")) {
      const slug = interview_id.replace(/^practice-/, "");
      const template = getPracticeTemplate(slug);
      if (template) {
        interview = {
          interview_id: template.interview_id,
          jobPosition: template.jobPosition,
          jobDescription: template.jobDescription,
          duration: template.duration,
          type: template.type,
          questionList: template.questionList,
          isPracticeTemplate: true,
        };
      }
    }

    if (!interview) {
      return NextResponse.json(
        { error: "Interview not found" },
        { status: 404 },
      );
    }

    const scorecard = await generateScorecard({
      jobPosition: interview.jobPosition,
      type: interview.type,
      durationSeconds,
      candidateName,
      questions: interview.questionList || [],
      transcript,
    });

    const attempt_id = randomUUID();
    const doc = {
      attempt_id,
      interview_id,
      candidateName,
      durationSeconds,
      transcript: transcript.slice(0, 200),
      scorecard,
      jobPosition: interview.jobPosition,
      type: interview.type,
      isGuest: Boolean(isGuest || interview.isPracticeTemplate),
      createdAt: new Date(),
    };

    await db.collection("attempts").insertOne(doc);

    return NextResponse.json(
      {
        success: true,
        attempt: {
          attempt_id,
          interview_id,
          candidateName,
          durationSeconds,
          jobPosition: doc.jobPosition,
          type: doc.type,
          scorecard,
          createdAt: doc.createdAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create attempt error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
