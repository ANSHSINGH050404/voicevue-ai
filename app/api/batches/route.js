import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getAuthUser } from "@/lib/request-auth";
import { toApiError } from "@/lib/api-errors";
import { batchCreateSchema, validate } from "@/lib/validations";
import { generateBatchCode } from "@/lib/progress";

/** Create a college/batch leaderboard group */
export async function POST(request) {
  try {
    const auth = await getAuthUser(request);
    if (!auth?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = validate(batchCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.errors },
        { status: 400 },
      );
    }

    const { name, college } = validation.data;
    const db = await getDb();

    let code = generateBatchCode();
    // ensure unique
    for (let i = 0; i < 5; i++) {
      const exists = await db.collection("batches").findOne({ code });
      if (!exists) break;
      code = generateBatchCode();
    }

    const doc = {
      code,
      name,
      college: college || null,
      createdBy: auth.email,
      members: [auth.email],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection("batches").insertOne(doc);
    await db.collection("users").updateOne(
      { email: auth.email },
      { $set: { batchCode: code, updatedAt: new Date() } },
    );

    return NextResponse.json(
      { success: true, batch: { code, name, college, members: 1 } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create batch error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}

/** List my batch membership */
export async function GET(request) {
  try {
    const auth = await getAuthUser(request);
    if (!auth?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDb();
    const user = await db.collection("users").findOne(
      { email: auth.email },
      { projection: { batchCode: 1 } },
    );

    if (!user?.batchCode) {
      return NextResponse.json({ success: true, batch: null });
    }

    const batch = await db.collection("batches").findOne({ code: user.batchCode });
    if (!batch) {
      return NextResponse.json({ success: true, batch: null });
    }

    return NextResponse.json({
      success: true,
      batch: {
        code: batch.code,
        name: batch.name,
        college: batch.college,
        members: batch.members?.length || 0,
      },
    });
  } catch (error) {
    console.error("Get batch error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
