"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CreateOption from "../_components/CreateOption";
import LatestInterviewList from "../_components/LatestInterviewList";
import WelcomeContainer from "../_components/WelcomeContainer";
import ScoreSparkline from "@/components/ScoreSparkline";
import { Button } from "@/components/ui/button";
import {
  Flame,
  History,
  Trophy,
  Gift,
  BookOpen,
  Loader2,
} from "lucide-react";

const DashboardPage = () => {
  const router = useRouter();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progressError, setProgressError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/progress", { credentials: "include" });
        const data = await res.json();
        if (res.ok) {
          setProgress(data.progress);
        } else {
          setProgressError(data.error || "Failed to load progress");
        }
      } catch {
        setProgressError("Failed to load progress");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-8">
      <WelcomeContainer />

      {/* P1/P2 progress strip */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-white">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-4">
            <h2 className="text-lg font-semibold">Your practice pulse</h2>
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
            ) : progressError ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-200 text-sm">
                {progressError}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MiniStat
                  label="Sessions"
                  value={progress?.totalAttempts ?? 0}
                />
                <MiniStat
                  label="Avg score"
                  value={progress?.averageScore ?? "—"}
                />
                <MiniStat
                  label="Streak"
                  value={`${progress?.streak?.currentStreak ?? 0}d`}
                />
                <MiniStat
                  label="Challenge"
                  value={`${progress?.challenge?.completedCount ?? 0}/7`}
                />
              </div>
            )}
            <ScoreSparkline points={progress?.series || []} height={72} />
          </div>
          <div className="grid grid-cols-2 gap-2 lg:w-64 shrink-0">
            <QuickLink
              icon={BookOpen}
              label="Library"
              onClick={() => router.push("/library")}
            />
            <QuickLink
              icon={History}
              label="History"
              onClick={() => router.push("/dashboard/history")}
            />
            <QuickLink
              icon={Flame}
              label="Challenge"
              onClick={() => router.push("/dashboard/challenge")}
            />
            <QuickLink
              icon={Trophy}
              label="Leaderboard"
              onClick={() => router.push("/dashboard/leaderboard")}
            />
            <QuickLink
              icon={Gift}
              label="Invite"
              onClick={() => router.push("/dashboard/referral")}
              className="col-span-2"
            />
          </div>
        </div>
        {progress?.challenge?.nextDay && (
          <div className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-gray-300">
              Next challenge:{" "}
              <span className="text-white font-medium">
                Day {progress.challenge.nextDay.day} —{" "}
                {progress.challenge.nextDay.title}
              </span>
            </p>
            <Button
              size="sm"
              className="shrink-0 bg-gradient-to-r from-orange-500 to-pink-600"
              onClick={() =>
                router.push(`/practice/${progress.challenge.nextDay.slug}`)
              }
            >
              Start today
            </Button>
          </div>
        )}
      </div>

      <CreateOption />
      <LatestInterviewList />
    </div>
  );
};

function MiniStat({ label, value }) {
  return (
    <div className="rounded-xl bg-black/30 border border-white/10 p-3">
      <p className="text-[10px] uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}

function QuickLink({ icon: Icon, label, onClick, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 hover:bg-white/10 px-3 py-3 text-sm text-left transition ${className}`}
    >
      <Icon className="w-4 h-4 text-purple-300" />
      {label}
    </button>
  );
}

export default DashboardPage;
