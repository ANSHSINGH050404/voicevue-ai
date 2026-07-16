import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { comparePassword, generateToken } from "@/lib/auth";
import { loginSchema, validate } from "@/lib/validations";
import { toApiError } from "@/lib/api-errors";

export async function POST(request) {
  try {
    const body = await request.json();

    const validation = validate(loginSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.errors },
        { status: 400 },
      );
    }

    const { email, password } = validation.data;

    const db = await getDb();
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    const isValidPassword = await comparePassword(password, user.password);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        picture: user.picture,
        referralCode: user.referralCode,
        batchCode: user.batchCode,
        attemptCount: user.attemptCount,
      },
      token,
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
