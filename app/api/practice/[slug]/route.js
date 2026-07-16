import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { toApiError } from "@/lib/api-errors";

/**
 * Ensure a guest practice interview exists in MongoDB and return it.
 * Public — no auth required.
 */
export async function GET(_request, { params }) {
  try {
    const { slug } = await params;
    const template = getPracticeTemplate(slug);

    if (!template) {
      return NextResponse.json(
        { error: "Practice template not found" },
        { status: 404 },
      );
    }

    const db = await getDb();
    const interviews = db.collection("interviews");

    const existing = await interviews.findOne({
      interview_id: template.interview_id,
    });

    if (existing) {
      return NextResponse.json({
        success: true,
        interview: {
          ...existing,
          _id: existing._id?.toString?.() || undefined,
        },
      });
    }

    const doc = {
      interview_id: template.interview_id,
      jobPosition: template.jobPosition,
      jobDescription: template.jobDescription,
      duration: template.duration,
      type: template.type,
      questionList: template.questionList,
      isPracticeTemplate: true,
      isPublic: true,
      userId: "system",
      userEmail: "practice@voicevue.ai",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await interviews.insertOne(doc);

    return NextResponse.json(
      {
        success: true,
        interview: {
          ...doc,
          _id: undefined,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Practice template error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
