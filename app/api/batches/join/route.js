import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getAuthUser } from "@/lib/request-auth";
import { toApiError } from "@/lib/api-errors";
import { batchJoinSchema, validate } from "@/lib/validations";

export async function POST(request) {
  try {
    const auth = await getAuthUser(request);
    if (!auth?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = validate(batchJoinSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.errors },
        { status: 400 },
      );
    }

    const code = validation.data.code.toUpperCase();
    const db = await getDb();
    const batch = await db.collection("batches").findOne({ code });

    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    await db.collection("batches").updateOne(
      { code },
      {
        $addToSet: { members: auth.email },
        $set: { updatedAt: new Date() },
      },
    );

    await db.collection("users").updateOne(
      { email: auth.email },
      { $set: { batchCode: code, updatedAt: new Date() } },
    );

    return NextResponse.json({
      success: true,
      batch: {
        code: batch.code,
        name: batch.name,
        college: batch.college,
      },
    });
  } catch (error) {
    console.error("Join batch error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
