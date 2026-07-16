import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { toApiError } from "@/lib/api-errors";

export async function GET(_request, { params }) {
  try {
    const { attempt_id } = await params;
    if (!attempt_id) {
      return NextResponse.json({ error: "Missing attempt id" }, { status: 400 });
    }

    const db = await getDb();
    const attempt = await db.collection("attempts").findOne(
      { attempt_id },
      { projection: { transcript: 0, _id: 0 } },
    );

    if (!attempt) {
      return NextResponse.json({ error: "Result not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, attempt });
  } catch (error) {
    console.error("Get attempt error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
