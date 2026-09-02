"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Trophy, Loader2, Users, Copy } from "lucide-react";

export default function LeaderboardPage() {
  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [createName, setCreateName] = useState("");
  const [createCollege, setCreateCollege] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/batches", { credentials: "include" });
      const data = await res.json();
      if (res.ok && data.batch) {
        setBatch(data.batch);
        const lb = await fetch(
          `/api/batches/${data.batch.code}/leaderboard`,
        );
        const lbData = await lb.json();
        if (lb.ok) {
          setLeaderboard(lbData.leaderboard || []);
          setBatch(lbData.batch || data.batch);
        }
      } else {
        setBatch(null);
        setLeaderboard([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createBatch = async () => {
    if (!createName.trim()) {
      toast.error("Enter a batch name");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/batches", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createName.trim(),
          college: createCollege.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success(`Batch created: ${data.batch.code}`);
      setCreateName("");
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const joinBatch = async () => {
    if (!joinCode.trim()) {
      toast.error("Enter a batch code");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/batches/join", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: joinCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success(`Joined ${data.batch.name}`);
      setJoinCode("");
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async () => {
    if (!batch?.code) return;
    await navigator.clipboard.writeText(batch.code);
    toast.success("Batch code copied");
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  return (
    <div className="text-white space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Trophy className="w-7 h-7 text-yellow-400" />
          Batch leaderboard
        </h1>
        <p className="text-gray-400 mt-1">
          Create a college or squad batch. Share the code — compete on best
          mock scores.
        </p>
      </div>

      {!batch ? (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            <h2 className="font-semibold flex items-center gap-2">
              <Users className="w-4 h-4" /> Create batch
            </h2>
            <Input
              placeholder="Batch name (e.g. CSE 2026)"
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              className="bg-black/30 border-white/20 text-white"
            />
            <Input
              placeholder="College (optional)"
              value={createCollege}
              onChange={(e) => setCreateCollege(e.target.value)}
              className="bg-black/30 border-white/20 text-white"
            />
            <Button
              disabled={busy}
              onClick={createBatch}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
            >
              Create
            </Button>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            <h2 className="font-semibold">Join with code</h2>
            <Input
              placeholder="BATCH01"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="bg-black/30 border-white/20 text-white uppercase"
            />
            <Button
              disabled={busy}
              onClick={joinBatch}
              className="w-full bg-white/10 hover:bg-white/20"
            >
              Join
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-yellow-200/70 uppercase">Your batch</p>
              <p className="text-xl font-bold">{batch.name}</p>
              {batch.college && (
                <p className="text-sm text-gray-400">{batch.college}</p>
              )}
              <p className="text-sm text-gray-300 mt-1">
                Code:{" "}
                <span className="font-mono text-yellow-300">{batch.code}</span> ·{" "}
                {batch.members} members
              </p>
            </div>
            <Button
              onClick={copyCode}
              className="bg-yellow-500/20 text-yellow-100 hover:bg-yellow-500/30"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy code
            </Button>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 font-semibold">
              Rankings (best score)
            </div>
            {leaderboard.length === 0 ? (
              <p className="p-8 text-center text-gray-400">
                No scored attempts yet. Complete a mock to appear here.
              </p>
            ) : (
              <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-gray-400 text-left">
                  <tr className="border-b border-white/10">
                    <th className="px-6 py-3">#</th>
                    <th className="px-2 py-3">Name</th>
                    <th className="px-2 py-3">Best</th>
                    <th className="px-2 py-3">Avg</th>
                    <th className="px-6 py-3">Attempts</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((row) => (
                    <tr
                      key={row.rank}
                      className="border-b border-white/5 hover:bg-white/5"
                    >
                      <td className="px-6 py-3 font-bold text-yellow-300">
                        {row.rank}
                      </td>
                      <td className="px-2 py-3">{row.name}</td>
                      <td className="px-2 py-3 font-semibold">{row.bestScore}</td>
                      <td className="px-2 py-3 text-gray-300">{row.avgScore}</td>
                      <td className="px-6 py-3 text-gray-400">{row.attempts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Switch batch code"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="bg-black/30 border-white/20 text-white max-w-xs"
            />
            <Button
              disabled={busy}
              onClick={joinBatch}
              variant="outline"
              className="border-white/20 text-white"
            >
              Switch batch
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
