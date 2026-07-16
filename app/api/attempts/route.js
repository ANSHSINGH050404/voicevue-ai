import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/mongodb";
import { generateScorecard } from "@/lib/feedback";
import { attemptSchema, validate } from "@/lib/validations";
import { toApiError } from "@/lib/api-errors";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { getAuthUser } from "@/lib/request-auth";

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

    const auth = await getAuthUser(request);
    const {
      interview_id,
      candidateName = "Candidate",
      durationSeconds = 0,
      transcript = [],
      isGuest = false,
      batchCode,
    } = validation.data;

    const db = await getDb();
    let interview = await db.collection("interviews").findOne({ interview_id });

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
      isGuest: Boolean(isGuest || interview.isPracticeTemplate) && !auth,
      userId: auth?.userId || null,
      userEmail: auth?.email || null,
      batchCode: batchCode ? String(batchCode).toUpperCase() : null,
      createdAt: new Date(),
    };

    // If user has a default batch on profile, attach it
    if (!doc.batchCode && auth?.userId) {
      const user = await db.collection("users").findOne(
        { email: auth.email },
        { projection: { batchCode: 1 } },
      );
      if (user?.batchCode) doc.batchCode = user.batchCode;
    }

    await db.collection("attempts").insertOne(doc);

    // Update user stats for streaks / history
    if (auth?.email) {
      await db.collection("users").updateOne(
        { email: auth.email },
        {
          $inc: { attemptCount: 1 },
          $set: { lastPracticeAt: new Date(), updatedAt: new Date() },
        },
      );
    }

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
          userId: doc.userId,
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

/** Logged-in user's practice history */
export async function GET(request) {
  try {
    const auth = await getAuthUser(request);
    if (!auth?.email && !auth?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDb();
    const attempts = await db
      .collection("attempts")
      .find({
        $or: [
          { userId: auth.userId },
          { userEmail: auth.email },
        ],
      })
      .project({ transcript: 0, _id: 0 })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json({ success: true, attempts });
  } catch (error) {
    console.error("List attempts error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
