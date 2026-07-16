import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getAuthUser } from "@/lib/request-auth";
import { toApiError } from "@/lib/api-errors";
import { generateReferralCode } from "@/lib/progress";

export async function GET(request) {
  try {
    const auth = await getAuthUser(request);
    if (!auth?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDb();
    let user = await db.collection("users").findOne(
      { email: auth.email },
      { projection: { password: 0 } },
    );

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.referralCode) {
      const code = generateReferralCode(user.name || "user");
      await db.collection("users").updateOne(
        { email: auth.email },
        { $set: { referralCode: code, referralCount: 0, updatedAt: new Date() } },
      );
      user.referralCode = code;
      user.referralCount = 0;
    }

    const invited = await db
      .collection("users")
      .find({ referredBy: user.referralCode })
      .project({ name: 1, email: 1, createdAt: 1, _id: 0 })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const origin =
      process.env.NEXT_PUBLIC_HOST_URL ||
      request.headers.get("origin") ||
      "https://voicevue-ai.vercel.app";

    return NextResponse.json({
      success: true,
      referral: {
        code: user.referralCode,
        count: user.referralCount || invited.length,
        inviteLink: `${origin.replace(/\/$/, "")}/auth?ref=${user.referralCode}`,
        practiceLink: `${origin.replace(/\/$/, "")}/library?ref=${user.referralCode}`,
        invited: invited.map((u) => ({
          name: u.name,
          email: u.email?.replace(/(.{2}).+(@.+)/, "$1***$2"),
          createdAt: u.createdAt,
        })),
        rewardNote:
          "Friends who sign up with your code unlock the same free practice library. You both climb the leaderboard faster with shared streaks.",
      },
    });
  } catch (error) {
    console.error("Referral error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
