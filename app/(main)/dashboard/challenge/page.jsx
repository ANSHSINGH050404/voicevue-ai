"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Flame, Loader2, CheckCircle2, Circle } from "lucide-react";
import { CHALLENGE_DAYS } from "@/lib/challenge";

export default function ChallengePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/progress", { credentials: "include" });
        const data = await res.json();
        if (res.ok) setProgress(data.progress);
        else setError(data.error || "Failed to load challenge progress");
      } catch {
        setError("Failed to load challenge progress");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  const challenge = progress?.challenge;
  const streak = progress?.streak?.currentStreak ?? 0;
  const days = challenge?.days || CHALLENGE_DAYS.map((d) => ({ ...d, completed: false }));

  return (
    <div className="text-white space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Flame className="w-7 h-7 text-orange-400" />
          7-day interview challenge
        </h1>
        <p className="text-gray-400 mt-1">
          Build a daily practice habit. Complete each day&apos;s mock to finish
          the challenge.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-4">
          <p className="text-xs text-orange-200/80 uppercase">Streak</p>
          <p className="text-3xl font-bold text-orange-300">{streak} days</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-gray-400 uppercase">Challenge</p>
          <p className="text-3xl font-bold">
            {challenge?.completedCount ?? 0}/{challenge?.totalDays ?? 7}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-gray-400 uppercase">Progress</p>
          <p className="text-3xl font-bold">{challenge?.percent ?? 0}%</p>
        </div>
      </div>

      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-orange-500 to-pink-500 transition-all"
          style={{ width: `${challenge?.percent ?? 0}%` }}
        />
      </div>

      <ul className="space-y-3">
        {days.map((day) => (
          <li
            key={day.day}
            className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${
              day.completed
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-white/10 bg-white/5"
            }`}
          >
            <div className="flex items-start gap-3 flex-1">
              {day.completed ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-6 h-6 text-gray-500 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">
                  Day {day.day}: {day.title}
                </p>
                <p className="text-sm text-gray-400 mt-1">{day.description}</p>
                <p className="text-xs text-purple-300 mt-2">Focus: {day.focus}</p>
              </div>
            </div>
            <Button
              onClick={() => router.push(`/practice/${day.slug}`)}
              className={
                day.completed
                  ? "bg-white/10 hover:bg-white/20"
                  : "bg-gradient-to-r from-orange-500 to-pink-600 hover:from-orange-600 hover:to-pink-700"
              }
            >
              {day.completed ? "Practice again" : "Start day"}
            </Button>
          </li>
        ))}
      </ul>

      {challenge?.finished && (
        <div className="rounded-2xl border border-purple-500/40 bg-purple-500/10 p-6 text-center">
          <p className="text-xl font-bold mb-2">Challenge complete 🎉</p>
          <p className="text-gray-300 mb-4">
            Share your streak and invite friends to beat your score.
          </p>
          <Button
            onClick={() => router.push("/dashboard/referral")}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Invite friends
          </Button>
        </div>
      )}
    </div>
  );
}
