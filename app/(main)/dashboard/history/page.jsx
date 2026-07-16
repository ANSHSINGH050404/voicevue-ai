"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import ScoreSparkline from "@/components/ScoreSparkline";
import { Loader2, History, ExternalLink } from "lucide-react";

export default function HistoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState([]);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [aRes, pRes] = await Promise.all([
          fetch("/api/attempts", { credentials: "include" }),
          fetch("/api/progress", { credentials: "include" }),
        ]);
        const aData = await aRes.json();
        const pData = await pRes.json();
        if (!aRes.ok) throw new Error(aData.error || "Failed to load history");
        setAttempts(aData.attempts || []);
        if (pRes.ok) setProgress(pData.progress);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-white">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  return (
    <div className="text-white space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <History className="w-7 h-7 text-purple-400" />
          Practice history
        </h1>
        <p className="text-gray-400 mt-1">
          Track scores over time and reopen any result card.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Sessions" value={progress?.totalAttempts ?? attempts.length} />
        <Stat label="Avg score" value={progress?.averageScore ?? "—"} />
        <Stat
          label="Current streak"
          value={`${progress?.streak?.currentStreak ?? 0}d`}
        />
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="font-semibold mb-3">Score trend</h2>
        <ScoreSparkline points={progress?.series || []} />
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 font-semibold">
          Recent attempts
        </div>
        {attempts.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <p className="mb-4">No practice sessions yet.</p>
            <Button
              onClick={() => router.push("/library")}
              className="bg-purple-600 hover:bg-purple-700"
            >
              Browse free mocks
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-white/10">
            {attempts.map((a) => (
              <li
                key={a.attempt_id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/5"
              >
                <div>
                  <p className="font-medium">{a.jobPosition}</p>
                  <p className="text-xs text-gray-400">
                    {a.createdAt
                      ? new Date(a.createdAt).toLocaleString()
                      : "—"}{" "}
                    · {a.type || "Mock"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    {a.scorecard?.overall ?? "—"}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10"
                    onClick={() => router.push(`/results/${a.attempt_id}`)}
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-1" />
                    Result
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}
