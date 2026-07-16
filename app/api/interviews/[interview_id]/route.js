import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { toApiError } from "@/lib/api-errors";

export async function GET(request, { params }) {
  try {
    const { interview_id } = await params;

    const db = await getDb();
    const interviewsCollection = db.collection("interviews");

    // Find interview by interview_id
    const interview = await interviewsCollection.findOne({ interview_id });

    if (!interview) {
      return NextResponse.json(
        { error: "Interview not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      interview: {
        ...interview,
        _id: interview._id.toString(),
      },
    });
  } catch (error) {
    console.error("Get interview error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
