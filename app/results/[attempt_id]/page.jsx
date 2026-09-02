"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Share2,
  Copy,
  Linkedin,
  Twitter,
  MessageCircle,
  Sparkles,
  Target,
  TrendingUp,
  AlertCircle,
  Home,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

function ScoreRing({ score }) {
  const clamped = Math.max(0, Math.min(100, score || 0));
  const color =
    clamped >= 80
      ? "text-emerald-400"
      : clamped >= 65
        ? "text-yellow-400"
        : "text-orange-400";

  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-white/10"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * 264} 264`}
          className={color}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-4xl font-bold ${color}`}>{clamped}</span>
        <span className="text-xs text-gray-400">/ 100</span>
      </div>
    </div>
  );
}

function SubscoreBar({ label, value }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-300">{label}</span>
        <span className="text-white font-medium">{v}</span>
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all"
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  );
}

export default function ResultPage() {
  const { attempt_id } = useParams();
  const router = useRouter();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!attempt_id) return;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/attempts/${attempt_id}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Result not found");
          return;
        }
        setAttempt(data.attempt);
      } catch {
        setError("Failed to load results");
      } finally {
        setLoading(false);
      }
    })();
  }, [attempt_id]);

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://voicevue-ai.vercel.app/results/${attempt_id}`;

  const shareText = attempt
    ? `I scored ${attempt.scorecard?.overall}/100 on a ${attempt.jobPosition} mock interview with VoiceVue AI 🎤 Try a free practice round:`
    : "Practice free AI mock interviews on VoiceVue";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Result link copied!");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const openShare = (network) => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);
    const urls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
    };
    if (urls[network]) {
      window.open(urls[network], "_blank", "noopener,noreferrer");
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "My VoiceVue interview score",
          text: shareText,
          url: shareUrl,
        });
      } catch {
        /* user cancelled */
      }
    } else {
      copyLink();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center text-white">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-purple-400" />
          <p className="text-gray-300">Loading your scorecard...</p>
        </div>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center text-white px-4">
        <div className="max-w-md text-center bg-white/5 border border-white/10 rounded-3xl p-8">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Result not found</h1>
          <p className="text-gray-400 mb-6">{error || "This share link is invalid."}</p>
          <Button onClick={() => router.push("/")} className="bg-purple-600 hover:bg-purple-700">
            <Home className="w-4 h-4 mr-2" />
            Back home
          </Button>
        </div>
      </div>
    );
  }

  const { scorecard } = attempt;
  const mins = Math.floor((attempt.durationSeconds || 0) / 60);
  const secs = (attempt.durationSeconds || 0) % 60;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        {/* Header / share card */}
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-purple-600/20 via-pink-600/10 to-transparent p-8 text-center shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sm text-purple-200 mb-4">
            <Sparkles className="w-4 h-4" />
            VoiceVue AI · Mock interview result
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            {attempt.candidateName}&apos;s scorecard
          </h1>
          <p className="text-gray-300 mb-6">
            {attempt.jobPosition}
            {attempt.type ? ` · ${attempt.type}` : ""} · {mins}m{" "}
            {secs.toString().padStart(2, "0")}s
          </p>

          <ScoreRing score={scorecard?.overall} />

          <p className="mt-6 text-gray-300 max-w-xl mx-auto">{scorecard?.summary}</p>

          {/* Share actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              onClick={nativeShare}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share result
            </Button>
            <Button
              variant="outline"
              onClick={copyLink}
              className="border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy link
            </Button>
            <Button
              variant="outline"
              onClick={() => openShare("whatsapp")}
              className="border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              WhatsApp
            </Button>
            <Button
              variant="outline"
              onClick={() => openShare("linkedin")}
              className="border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              <Linkedin className="w-4 h-4 mr-2" />
              LinkedIn
            </Button>
            <Button
              variant="outline"
              onClick={() => openShare("twitter")}
              className="border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              <Twitter className="w-4 h-4 mr-2" />
              X
            </Button>
          </div>
        </div>

        {/* Subscores */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-400" />
            Breakdown
          </h2>
          <SubscoreBar label="Clarity" value={scorecard?.subscores?.clarity} />
          <SubscoreBar label="Structure" value={scorecard?.subscores?.structure} />
          <SubscoreBar
            label="Confidence"
            value={scorecard?.subscores?.confidence}
          />
          <SubscoreBar
            label="Technical depth"
            value={scorecard?.subscores?.technical}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-6">
            <h2 className="text-lg font-semibold text-emerald-300 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Strengths
            </h2>
            <ul className="space-y-3">
              {(scorecard?.strengths || []).length ? (
                (scorecard?.strengths || []).map((item, i) => (
                  <li key={i} className="text-gray-200 text-sm flex gap-2">
                    <span className="text-emerald-400">✓</span>
                    <span>{item}</span>
                  </li>
                ))
              ) : (
                <li className="text-gray-400 text-sm">
                  No strengths highlighted for this round. Try a longer
                  answer next time so we have more to score.
                </li>
              )}
            </ul>
          </div>
          <div className="rounded-3xl border border-orange-500/20 bg-orange-500/5 p-6">
            <h2 className="text-lg font-semibold text-orange-300 mb-4">
              Improve next
            </h2>
            <ul className="space-y-3">
              {(scorecard?.improvements || []).length ? (
                (scorecard?.improvements || []).map((item, i) => (
                  <li key={i} className="text-gray-200 text-sm flex gap-2">
                    <span className="text-orange-400">→</span>
                    <span>{item}</span>
                  </li>
                ))
              ) : (
                <li className="text-gray-400 text-sm">
                  No specific improvements listed. Replay this mock and
                  expand on examples for richer feedback.
                </li>
              )}
            </ul>
          </div>
        </div>

        {scorecard?.nextSteps?.length > 0 && (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold mb-4">Next practice steps</h2>
            <ol className="list-decimal list-inside space-y-2 text-gray-300 text-sm">
              {scorecard.nextSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={() => router.push(`/interview/${attempt.interview_id}`)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Practice this role again
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/#free-mocks")}
            className="border-white/20 bg-white/5 text-white hover:bg-white/10"
          >
            Try another free mock
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/auth")}
            className="border-white/20 bg-white/5 text-white hover:bg-white/10"
          >
            Create account to save progress
          </Button>
        </div>
      </div>
    </div>
  );
}
