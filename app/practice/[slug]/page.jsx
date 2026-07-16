"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Guest entry: seeds the practice interview then sends user to join page.
 * No login required.
 */
export default function PracticeSlugPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;

    (async () => {
      try {
        const res = await fetch(`/api/practice/${slug}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Practice template not found");
          return;
        }
        const interviewId = data.interview?.interview_id;
        if (!interviewId) {
          setError("Invalid practice template");
          return;
        }
        router.replace(`/interview/${interviewId}`);
      } catch {
        setError("Could not start free mock. Please try again.");
      }
    })();
  }, [slug, router]);

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center px-4 text-white">
        <div className="max-w-md text-center bg-white/5 border border-white/10 rounded-3xl p-8">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Unable to start</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <Button
            onClick={() => router.push("/")}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Back home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center text-white">
      <div className="text-center">
        <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-purple-400" />
        <p className="text-lg font-medium">Preparing your free mock...</p>
        <p className="text-gray-400 text-sm mt-2">No account needed</p>
      </div>
    </div>
  );
}
