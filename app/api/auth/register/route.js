import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { hashPassword } from "@/lib/auth";
import { registerSchema, validate } from "@/lib/validations";
import { toApiError } from "@/lib/api-errors";
import { generateReferralCode } from "@/lib/progress";

export async function POST(request) {
  try {
    const body = await request.json();

    const validation = validate(registerSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.errors },
        { status: 400 },
      );
    }

    const { name, email, password, referralCode, batchCode } = validation.data;

    const db = await getDb();
    const usersCollection = db.collection("users");

    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists with this email" },
        { status: 409 },
      );
    }

    const hashedPassword = await hashPassword(password);
    const myReferralCode = generateReferralCode(name);

    let referredBy = null;
    if (referralCode) {
      const ref = String(referralCode).toUpperCase();
      const referrer = await usersCollection.findOne({ referralCode: ref });
      if (referrer) {
        referredBy = ref;
        await usersCollection.updateOne(
          { referralCode: ref },
          { $inc: { referralCount: 1 }, $set: { updatedAt: new Date() } },
        );
      }
    }

    let joinedBatch = null;
    if (batchCode) {
      const code = String(batchCode).toUpperCase();
      const batch = await db.collection("batches").findOne({ code });
      if (batch) {
        joinedBatch = code;
        await db.collection("batches").updateOne(
          { code },
          {
            $addToSet: { members: email },
            $set: { updatedAt: new Date() },
          },
        );
      }
    }

    const result = await usersCollection.insertOne({
      name,
      email,
      password: hashedPassword,
      picture: null,
      referralCode: myReferralCode,
      referralCount: 0,
      referredBy,
      batchCode: joinedBatch,
      attemptCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          id: result.insertedId,
          name,
          email,
          referralCode: myReferralCode,
          batchCode: joinedBatch,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
