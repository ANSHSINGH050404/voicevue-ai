import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { toApiError } from "@/lib/api-errors";

/**
 * Public leaderboard for a batch code (opt-in display names only).
 */
export async function GET(_request, { params }) {
  try {
    const { code: raw } = await params;
    const code = String(raw || "").toUpperCase();
    if (!code) {
      return NextResponse.json({ error: "Missing batch code" }, { status: 400 });
    }

    const db = await getDb();
    const batch = await db.collection("batches").findOne({ code });
    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    const members = batch.members || [];
    const attempts = await db
      .collection("attempts")
      .find({
        $or: [
          { batchCode: code },
          { userEmail: { $in: members } },
        ],
      })
      .project({
        userEmail: 1,
        candidateName: 1,
        scorecard: 1,
        createdAt: 1,
        jobPosition: 1,
      })
      .toArray();

    // Aggregate best + average per user/email or candidate name
    const map = new Map();
    for (const a of attempts) {
      const key = a.userEmail || a.candidateName || "anon";
      if (!map.has(key)) {
        map.set(key, {
          key,
          displayName: a.candidateName || (a.userEmail ? a.userEmail.split("@")[0] : "Player"),
          scores: [],
          lastAt: a.createdAt,
        });
      }
      const row = map.get(key);
      if (typeof a.scorecard?.overall === "number") {
        row.scores.push(a.scorecard.overall);
      }
      if (new Date(a.createdAt) > new Date(row.lastAt)) {
        row.lastAt = a.createdAt;
        if (a.candidateName) row.displayName = a.candidateName;
      }
    }

    const leaderboard = Array.from(map.values())
      .map((row) => {
        const avg = row.scores.length
          ? Math.round(row.scores.reduce((s, n) => s + n, 0) / row.scores.length)
          : 0;
        const best = row.scores.length ? Math.max(...row.scores) : 0;
        return {
          name: row.displayName,
          attempts: row.scores.length,
          avgScore: avg,
          bestScore: best,
          lastAt: row.lastAt,
        };
      })
      .filter((r) => r.attempts > 0)
      .sort((a, b) => b.bestScore - a.bestScore || b.avgScore - a.avgScore)
      .slice(0, 50)
      .map((r, i) => ({ rank: i + 1, ...r }));

    return NextResponse.json({
      success: true,
      batch: {
        code: batch.code,
        name: batch.name,
        college: batch.college,
        members: members.length,
      },
      leaderboard,
    });
  } catch (error) {
    console.error("Leaderboard error:", error);
    const { status, body } = toApiError(error);
    return NextResponse.json(body, { status });
  }
}
