import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getAuthUser } from "@/lib/request-auth";
import { toApiError } from "@/lib/api-errors";
import { CHALLENGE_DAYS } from "@/lib/challenge";
import {
  averageScore,
  challengeProgress,
  computeStreak,
  scoreSeries,
} from "@/lib/progress";

export async function GET(request) {
  try {
    const auth = await getAuthUser(request);
    if (!auth?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDb();
    const attempts = await db
      .collection("attempts")
      .find({
        $or: [{ userId: auth.userId }, { userEmail: auth.email }],
      })
      .project({ transcript: 0 })
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    const streak = computeStreak(attempts);
    const series = scoreSeries(attempts, 15);
    const avg = averageScore(attempts);
    const challenge = challengeProgress(attempts, CHALLENGE_DAYS);

    const byRole = {};
    for (const a of attempts) {
      const key = a.jobPosition || "Other";
      if (!byRole[key]) byRole[key] = { count: 0, total: 0 };
      byRole[key].count += 1;
      if (typeof a.scorecard?.overall === "number") {
        byRole[key].total += a.scorecard.overall;
      }
    }
    const roleBreakdown = Object.entries(byRole).map(([role, v]) => ({
      role,
      count: v.count,
      avgScore: v.count ? Math.round(v.total / v.count) : null,
    }));

    return NextResponse.json({
      success: true,
      progress: {
        totalAttempts: attempts.length,
        averageScore: avg,
        streak,
        series,
        challenge,
        roleBreakdown,
        recent: attempts.slice(0, 5).map((a) => ({
          attempt_id: a.attempt_id,
          jobPosition: a.jobPosition,
          score: a.scorecard?.overall,
          createdAt: a.createdAt,
          interview_id: a.interview_id,
        })),
      },
    });
  } catch (error) {
    console.error("Progress error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
