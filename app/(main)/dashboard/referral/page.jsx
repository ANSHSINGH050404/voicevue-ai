"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Gift, Copy, Loader2, Share2 } from "lucide-react";

export default function ReferralPage() {
  const [loading, setLoading] = useState(true);
  const [referral, setReferral] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/referral", { credentials: "include" });
        const data = await res.json();
        if (res.ok) setReferral(data.referral);
        else toast.error(data.error || "Failed to load referral");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Could not copy");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  if (!referral) {
    return (
      <div className="text-gray-400 py-10">Could not load referral data.</div>
    );
  }

  return (
    <div className="text-white space-y-8 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Gift className="w-7 h-7 text-pink-400" />
          Invite friends
        </h1>
        <p className="text-gray-400 mt-1">
          Share your code. Friends who sign up practice free and you both show
          up on batch leaderboards faster.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-purple-600/20 to-pink-600/10 p-6 space-y-4">
        <div>
          <p className="text-xs text-gray-400 uppercase mb-1">Your code</p>
          <div className="flex gap-2">
            <Input
              readOnly
              value={referral.code}
              className="bg-black/30 border-white/20 text-white font-mono text-lg"
            />
            <Button
              onClick={() => copy(referral.code, "Code")}
              aria-label="Copy referral code"
              className="bg-white/10 hover:bg-white/20"
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div>
          <p className="text-xs text-gray-400 uppercase mb-1">Invite link</p>
          <div className="flex gap-2">
            <Input
              readOnly
              value={referral.inviteLink}
              className="bg-black/30 border-white/20 text-white text-sm"
            />
            <Button
              onClick={() => copy(referral.inviteLink, "Link")}
              aria-label="Copy invite link"
              className="bg-gradient-to-r from-purple-600 to-pink-600"
            >
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <p className="text-sm text-gray-300">{referral.rewardNote}</p>
        <p className="text-2xl font-bold">
          {referral.count}{" "}
          <span className="text-base font-normal text-gray-400">
            friends joined
          </span>
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5">
        <div className="px-6 py-4 border-b border-white/10 font-semibold">
          Recent invites
        </div>
        {referral.invited?.length ? (
          <ul className="divide-y divide-white/10">
            {referral.invited.map((u, i) => (
              <li key={i} className="px-6 py-3 flex justify-between text-sm">
                <span>{u.name}</span>
                <span className="text-gray-500">{u.email}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-6 text-gray-400 text-sm">
            No invites yet. Share your link on WhatsApp or LinkedIn.
          </p>
        )}
      </div>
    </div>
  );
}
