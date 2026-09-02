"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InterviewDataContext } from "@/context/InterviewDataContext";
import { formatDurationLabel } from "@/lib/interview-duration";
import {
  saveCandidateName,
  loadCandidateName,
} from "@/lib/candidate-session";
import {
  Info,
  Clock,
  User,
  Wifi,
  Mic,
  Volume2,
  AlertCircle,
  Loader2,
  Headphones,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useContext } from "react";

const Interview = () => {
  const { interview_id } = useParams();
  const router = useRouter();
  const { setInterviewInfo } = useContext(InterviewDataContext) || {};

  const [name, setName] = useState("");
  const [interviewData, setInterviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (interview_id) {
      setName(loadCandidateName(interview_id));
      getInterviewDetails();
    }
  }, [interview_id]);

  const getInterviewDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/interviews/${interview_id}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to load interview details");
        return;
      }

      if (!data.interview) {
        setError("Interview not found");
        return;
      }

      setInterviewData(data.interview);

      if (setInterviewInfo) {
        setInterviewInfo(data.interview);
      }
    } catch (err) {
      console.error("Error fetching interview:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onJoinInterview = async () => {
    if (!name.trim()) return;

    try {
      setJoining(true);
      setError("");

      const response = await fetch(`/api/interviews/${interview_id}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to join interview. Please try again.");
        return;
      }

      if (!data.interview) {
        setError("Interview not found");
        return;
      }

      saveCandidateName(interview_id, name);

      if (setInterviewInfo) {
        setInterviewInfo({
          ...data.interview,
          userName: name.trim(),
          interviewData: data.interview,
        });
      }

      router.push(`/interview/${interview_id}/start`);
    } catch (err) {
      console.error("Error joining interview:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setJoining(false);
    }
  };

  const shell =
    "min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black";

  if (loading) {
    return (
      <div className={`${shell} flex items-center justify-center`}>
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-purple-400" />
          <p className="text-gray-400">Loading interview details...</p>
        </div>
      </div>
    );
  }

  if (error && !interviewData) {
    return (
      <div className={`${shell} flex items-center justify-center px-4`}>
        <div className="bg-white/5 rounded-3xl border border-white/10 p-8 max-w-md mx-auto text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">Oops!</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <Button
            onClick={() => window.location.reload()}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${shell} px-6 py-12`}>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white/5 rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-12 text-center text-white">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Headphones className="w-10 h-10 text-purple-600" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Voice interview</h1>
            <p className="text-purple-100 text-lg">
              Microphone only — no camera required
            </p>
          </div>

          <div className="px-8 py-10">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-white mb-4">
                {interviewData?.jobPosition || "Practice interview"}
              </h2>
              <div className="flex items-center justify-center gap-2 text-gray-300 mb-6">
                <Clock className="w-5 h-5" />
                <span className="text-lg">
                  {formatDurationLabel(interviewData?.duration)}
                </span>
              </div>
              {interviewData?.type && (
                <div className="inline-block bg-purple-500/20 text-purple-200 px-4 py-2 rounded-full text-sm font-medium">
                  {interviewData.type}
                </div>
              )}
            </div>

            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-300 mb-3">
                <User className="w-4 h-4 inline mr-2" />
                Enter Your Full Name
              </label>
              <Input
                placeholder="e.g. Ansh Singh"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-lg py-3 px-4 rounded-xl border-2 border-white/15 bg-black/30 text-white placeholder:text-gray-500 focus:border-purple-500"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && name.trim()) {
                    onJoinInterview();
                  }
                }}
              />
            </div>

            <div className="bg-purple-500/10 border-l-4 border-purple-500 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3 mb-4">
                <Info className="w-5 h-5 text-purple-300 mt-0.5" />
                <h3 className="text-lg font-semibold text-white">
                  Before You Begin
                </h3>
              </div>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-center gap-3">
                  <Wifi className="w-4 h-4 text-emerald-400" />
                  <span>Use a stable internet connection</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mic className="w-4 h-4 text-emerald-400" />
                  <span>Allow microphone access when prompted</span>
                </li>
                <li className="flex items-center gap-3">
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  <span>Find a quiet place and check your speakers</span>
                </li>
              </ul>
            </div>

            {error && interviewData && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-2 text-red-200">
                  <AlertCircle className="w-5 h-5" />
                  <span className="font-medium">{error}</span>
                </div>
              </div>
            )}

            <div className="text-center">
              <Button
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 px-8 rounded-xl text-lg shadow-lg disabled:opacity-50"
                disabled={!name.trim() || joining}
                onClick={onJoinInterview}
              >
                {joining ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Joining...
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5 mr-2" />
                    Join voice interview
                  </>
                )}
              </Button>
              {!name.trim() && (
                <p className="text-sm text-gray-500 mt-2">
                  Please enter your name to continue
                </p>
              )}
            </div>
          </div>

          <div className="bg-black/30 px-8 py-4 text-center text-sm text-gray-400">
            <p>
              Need help?{" "}
              <a
                href="mailto:hello@voicevue.ai"
                className="text-purple-300 hover:text-purple-200 underline underline-offset-2"
              >
                Email support
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interview;
