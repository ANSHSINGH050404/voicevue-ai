"use client";

import {
  Timer,
  Mic,
  MicOff,
  PhoneOff,
  Settings,
  Users,
  Calendar,
  Briefcase,
  Loader2,
  X,
} from "lucide-react";
import { useState, useEffect, useContext, useMemo, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { InterviewDataContext } from "@/context/InterviewDataContext";
import Vapi from "@vapi-ai/web";
import AlertConformation from "./_components/AlertConformation";
import { toast } from "sonner";
import { parseDurationMinutes } from "@/lib/interview-duration";
import { loadCandidateName, saveCandidateName } from "@/lib/candidate-session";

const StartInterview = () => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [connectionState, setConnectionState] = useState("disconnected");
  const [submitting, setSubmitting] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { interview_id } = useParams();
  const router = useRouter();

  const { interviewInfo, setInterviewInfo } = useContext(InterviewDataContext);
  const transcriptRef = useRef([]);
  const endingRef = useRef(false);
  const timeRef = useRef(0);
  const warnedRef = useRef(false);

  const vapi = useMemo(
    () => new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY),
    [],
  );

  const durationMinutes = parseDurationMinutes(
    interviewInfo?.duration || interviewInfo?.interviewData?.duration,
  );
  const durationSeconds = durationMinutes * 60;

  useEffect(() => {
    if (!interviewInfo && interview_id) {
      fetchInterviewDetails();
    }
  }, [interview_id]);

  useEffect(() => {
    if (
      interview_id &&
      interviewInfo?.userName &&
      interviewInfo.userName !== "Candidate"
    ) {
      saveCandidateName(interview_id, interviewInfo.userName);
    }
  }, [interview_id, interviewInfo?.userName]);

  const fetchInterviewDetails = async () => {
    try {
      const response = await fetch(`/api/interviews/${interview_id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch interview");
      }

      if (data.interview) {
        const storedName = loadCandidateName(interview_id);
        setInterviewInfo((prev) => ({
          ...data.interview,
          interviewData: data.interview,
          userName: prev?.userName || storedName || "Candidate",
        }));
      }
    } catch (err) {
      console.error("Error fetching interview:", err);
    }
  };

  const finishInterview = useCallback(
    async (reason = "ended") => {
      if (endingRef.current) return;
      endingRef.current = true;
      setSubmitting(true);
      setIsRunning(false);

      try {
        try {
          vapi.stop();
        } catch {
          /* already stopped */
        }

        const isGuest =
          Boolean(interviewInfo?.isPracticeTemplate) ||
          String(interview_id || "").startsWith("practice-");

        const response = await fetch("/api/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            interview_id,
            candidateName: interviewInfo?.userName || "Candidate",
            durationSeconds: timeRef.current,
            transcript: transcriptRef.current.slice(-100),
            isGuest,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Failed to generate feedback");
        }

        toast.success("Scorecard ready!");
        router.push(`/results/${data.attempt.attempt_id}`);
      } catch (err) {
        console.error("Finish interview error:", err, reason);
        toast.error(err.message || "Could not generate feedback");
        endingRef.current = false;
        setSubmitting(false);
      }
    },
    [interview_id, interviewInfo, router, vapi],
  );

  useEffect(() => {
    const onMessage = (message) => {
      try {
        if (message?.type === "transcript" && message.transcript) {
          transcriptRef.current.push({
            role: message.role || message.transcriptType || "user",
            content: message.transcript,
          });
        } else if (message?.type === "conversation-update" && message.conversation) {
          const mapped = message.conversation
            .filter((m) => m?.content || m?.message)
            .map((m) => ({
              role: m.role || "unknown",
              content: m.content || m.message || "",
            }));
          if (mapped.length) {
            transcriptRef.current = mapped;
          }
        } else if (message?.role && (message?.content || message?.message)) {
          transcriptRef.current.push({
            role: message.role,
            content: message.content || message.message,
          });
        }
      } catch (e) {
        console.error("Transcript capture error:", e);
      }
    };

    vapi.on("call-start", () => {
      setConnectionState("connected");
      setIsRunning(true);
      try {
        setIsMuted(Boolean(vapi.isMuted?.()));
      } catch {
        setIsMuted(false);
      }
    });
    vapi.on("call-end", () => {
      setConnectionState("disconnected");
      setIsRunning(false);
      if (!endingRef.current && timeRef.current > 5) {
        finishInterview("call-end");
      }
    });
    vapi.on("message", onMessage);
    vapi.on("speech-start", () => {});
    vapi.on("speech-end", () => {});
    vapi.on("error", (e) => {
      console.error("Vapi Error:", e);
      setConnectionState("error");
      setIsRunning(false);
      toast.error("Voice connection failed. You can retry.");
    });
    return () => vapi.removeAllListeners();
  }, [vapi, finishInterview]);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setTime((prev) => {
          const next = prev + 1;
          timeRef.current = next;
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning || endingRef.current || !durationSeconds) return;

    if (time === Math.max(durationSeconds - 30, 1) && !warnedRef.current) {
      warnedRef.current = true;
      toast.message("30 seconds remaining — wrapping up soon.");
    }

    if (time >= durationSeconds) {
      toast.info("Time's up — wrapping up your interview.");
      try {
        vapi.stop();
      } catch {
        /* ignore */
      }
      setIsRunning(false);
      finishInterview("duration-elapsed");
    }
  }, [time, isRunning, durationSeconds, finishInterview, vapi]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const toggleMute = () => {
    const next = !isMuted;
    try {
      vapi.setMuted(next);
      setIsMuted(typeof vapi.isMuted === "function" ? vapi.isMuted() : next);
    } catch (err) {
      console.error("Mute error:", err);
      setIsMuted(next);
    }
  };

  const getUserInitials = (name) => {
    return (
      name
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase() || "U"
    );
  };

  const startCall = () => {
    if (connectionState === "connected" || connectionState === "connecting")
      return;

    if (!process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY) {
      toast.error("Voice interview is not configured (missing Vapi key)");
      return;
    }

    const questions =
      (
        interviewInfo?.questionList ||
        interviewInfo?.interviewData?.questionList
      )
        ?.map((item) => item?.question)
        .join(", ") || "";

    const assistantOptions = {
      name: "AI Recruiter",
      firstMessage: `Hi ${interviewInfo?.userName || "Candidate"}, I'm your AI recruiter. Ready for your ${interviewInfo?.jobPosition || "interview"}?`,
      transcriber: {
        provider: "deepgram",
        model: "nova-2",
        language: "en-US",
      },
      voice: {
        provider: "11labs",
        voiceId: "sarah",
      },
      model: {
        provider: "openai",
        model: "gpt-3.5-turbo",
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content: `You are an expert technical interviewer for the position of ${interviewInfo?.jobPosition}.
Your task is to conduct a professional interview.
ASK THESE QUESTIONS ONE BY ONE:
${questions}

RULES:
1. Start with a friendly welcome.
2. Ask exactly one question at a time.
3. Wait for the candidate's answer before proceeding.
4. Provide very brief, encouraging feedback after each answer.
5. Keep your responses concise to ensure a smooth voice conversation.
6. This session is about ${durationMinutes} minutes. When time is nearly up, thank the candidate and close politely.`,
          },
        ],
      },
    };

    try {
      endingRef.current = false;
      warnedRef.current = false;
      transcriptRef.current = [];
      setTime(0);
      timeRef.current = 0;
      setConnectionState("connecting");
      vapi.start(assistantOptions);
    } catch (err) {
      console.error("Vapi Start Error:", err);
      setConnectionState("error");
      toast.error("Could not start voice interview");
    }
  };

  const stopInterview = () => {
    try {
      vapi.stop();
    } catch {
      /* ignore */
    }
    setIsRunning(false);
    finishInterview("manual-stop");
  };

  if (submitting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center text-white">
        <div className="text-center max-w-md px-6">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-purple-400" />
          <h2 className="text-2xl font-bold mb-2">Building your scorecard...</h2>
          <p className="text-gray-300">
            Scoring clarity, structure, confidence, and technical depth. This
            takes a few seconds.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-600/20 rounded-lg">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  AI Interview Session
                </h1>
                <div className="flex items-center gap-4 mt-2 text-gray-300">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    <span className="text-sm">
                      {interviewInfo?.jobPosition}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">{interviewInfo?.type}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-green-600/20 px-4 py-2 rounded-lg">
                <Timer className="w-5 h-5 text-green-400" />
                <span className="text-xl font-mono text-green-400 font-bold">
                  {formatTime(time)}
                </span>
                <span className="text-xs text-gray-400 hidden sm:inline">
                  / {durationMinutes} min
                </span>
              </div>
              {connectionState === "connected" ? (
                <>
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-sm text-gray-300">Live</span>
                </>
              ) : (
                <span className="text-sm text-gray-500">Not live</span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
            <div className="relative h-[400px] flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-purple-600/10" />

              <div className="relative z-10 text-center">
                <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
                    <Users className="w-10 h-10 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  AI Recruiter
                </h3>
                <p className="text-blue-200">
                  {connectionState === "connected"
                    ? "Listening..."
                    : connectionState === "connecting"
                      ? "Connecting..."
                      : connectionState === "error"
                        ? "Connection failed"
                        : "Ready for Interview"}
                </p>

                {connectionState === "disconnected" && (
                  <Button
                    onClick={startCall}
                    className="mt-6 bg-white text-blue-600 hover:bg-blue-50 font-bold px-8 py-6 rounded-2xl text-lg shadow-xl"
                  >
                    Start AI Interview
                  </Button>
                )}

                {connectionState === "error" && (
                  <Button
                    onClick={startCall}
                    className="mt-6 bg-white text-blue-600 hover:bg-blue-50 font-bold px-8 py-6 rounded-2xl text-lg shadow-xl"
                  >
                    Retry connection
                  </Button>
                )}

                {connectionState === "connected" && (
                  <div className="flex items-center justify-center gap-1 mt-4">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                    <div
                      className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"
                      style={{ animationDelay: "0.2s" }}
                    />
                    <div
                      className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"
                      style={{ animationDelay: "0.4s" }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-black/20">
              <div className="flex items-center justify-between">
                <span className="text-white font-medium">AI Recruiter</span>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${connectionState === "connected" ? "bg-green-400" : "bg-gray-400"}`}
                  />
                  <span
                    className={`text-sm ${connectionState === "connected" ? "text-green-400" : "text-gray-400"}`}
                  >
                    {connectionState.charAt(0).toUpperCase() +
                      connectionState.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
            <div className="relative h-[400px] flex items-center justify-center">
              <div className="text-center">
                <div className="w-32 h-32 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl font-bold text-white">
                    {getUserInitials(interviewInfo?.userName)}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {interviewInfo?.userName || "Candidate"}
                </h3>
                <p className="text-gray-400">Voice only — no camera</p>
              </div>
            </div>

            <div className="p-4 bg-black/20">
              <div className="flex items-center justify-between">
                <span className="text-white font-medium">
                  {interviewInfo?.userName || "You"}
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full" />
                  <span className="text-sm text-green-400">You</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 border border-white/10 relative">
          <div className="flex items-center justify-center gap-4">
            <Button
              type="button"
              aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
              onClick={toggleMute}
              className={`w-14 h-14 rounded-full transition-all duration-200 ${
                isMuted
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-gray-600 hover:bg-gray-700"
              }`}
            >
              {isMuted ? (
                <MicOff className="w-6 h-6 text-white" />
              ) : (
                <Mic className="w-6 h-6 text-white" />
              )}
            </Button>

            <div className="relative">
              <Button
                type="button"
                aria-label="Session settings"
                aria-expanded={settingsOpen}
                onClick={() => setSettingsOpen((open) => !open)}
                className="w-14 h-14 rounded-full bg-gray-600 hover:bg-gray-700 transition-all duration-200"
              >
                {settingsOpen ? (
                  <X className="w-6 h-6 text-white" />
                ) : (
                  <Settings className="w-6 h-6 text-white" />
                )}
              </Button>
              {settingsOpen && (
                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-64 rounded-xl border border-white/10 bg-gray-900 p-4 text-left shadow-xl z-20">
                  <p className="text-sm font-medium text-white mb-2">
                    Session
                  </p>
                  <p className="text-xs text-gray-400 mb-1">
                    Length: {durationMinutes} minutes
                  </p>
                  <p className="text-xs text-gray-400 mb-1">
                    This is a voice-only interview. Mute uses your microphone
                    via the voice client.
                  </p>
                  <p className="text-xs text-gray-500">
                    The session ends automatically when time is up.
                  </p>
                </div>
              )}
            </div>

            <AlertConformation stopInterview={stopInterview}>
              <Button
                type="button"
                aria-label="End interview"
                className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 transition-all duration-200"
              >
                <PhoneOff className="w-6 h-6 text-white" />
              </Button>
            </AlertConformation>
          </div>

          <div className="flex items-center justify-center gap-6 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  isMuted ? "bg-red-400" : "bg-green-400"
                }`}
              />
              <span className="text-gray-300">
                {isMuted ? "Muted" : "Microphone On"}
              </span>
            </div>
            <p className="text-gray-400 text-xs sm:text-sm">
              End call → get AI scorecard you can share
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StartInterview;
