"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Public shareable batch leaderboard */
export default function PublicLeaderboardPage() {
  const { code } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!code) return;
    (async () => {
      try {
        const res = await fetch(`/api/batches/${code}/leaderboard`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Not found");
        setData(json);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [code]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
        <p>{error || "Leaderboard not found"}</p>
        <Button onClick={() => router.push("/")}>Home</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Trophy className="w-10 h-10 text-yellow-400 mx-auto mb-3" />
          <h1 className="text-3xl font-bold">{data.batch.name}</h1>
          {data.batch.college && (
            <p className="text-gray-400">{data.batch.college}</p>
          )}
          <p className="text-sm text-gray-500 mt-1">
            Code {data.batch.code} · {data.batch.members} members
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden mb-6">
          {data.leaderboard?.length ? (
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-400 text-left">
                <tr className="border-b border-white/10">
                  <th className="px-4 py-3">#</th>
                  <th className="px-2 py-3">Name</th>
                  <th className="px-2 py-3">Best</th>
                  <th className="px-4 py-3">Attempts</th>
                </tr>
              </thead>
              <tbody>
                {data.leaderboard.map((row) => (
                  <tr key={row.rank} className="border-b border-white/5">
                    <td className="px-4 py-3 text-yellow-300 font-bold">
                      {row.rank}
                    </td>
                    <td className="px-2 py-3">{row.name}</td>
                    <td className="px-2 py-3 font-semibold">{row.bestScore}</td>
                    <td className="px-4 py-3 text-gray-400">{row.attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          ) : (
            <p className="p-8 text-center text-gray-400">No scores yet.</p>
          )}
        </div>

        <div className="flex justify-center gap-3">
          <Button
            onClick={() => router.push(`/auth?batch=${data.batch.code}`)}
            className="bg-gradient-to-r from-purple-600 to-pink-600"
          >
            Join this batch
          </Button>
          <Button
            variant="outline"
            className="border-white/20 text-white"
            onClick={() => router.push("/library")}
          >
            Practice free
          </Button>
        </div>
      </div>
    </div>
  );
}
