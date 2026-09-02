"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Sparkles,
  Filter,
} from "lucide-react";
import {
  listPracticeCategories,
  listPracticeTemplates,
} from "@/lib/practice-templates";
import { useUser } from "@/app/provider";

export default function LibraryPage() {
  const router = useRouter();
  const { user } = useUser();
  const templates = listPracticeTemplates();
  const categories = ["All", ...listPracticeCategories()];
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    if (category === "All") return templates;
    return templates.filter((t) => t.category === category);
  }, [category, templates]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      <header className="border-b border-white/10 backdrop-blur-xl bg-black/20 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 font-bold text-lg"
          >
            <Sparkles className="w-5 h-5 text-purple-400" />
            VoiceVue AI
          </button>
          <div className="flex gap-2">
            {user ? (
              <button
                onClick={() => router.push("/dashboard")}
                className="px-4 py-2 rounded-full border border-white/20 text-sm hover:bg-white/5"
              >
                Dashboard
              </button>
            ) : (
              <button
                onClick={() => router.push("/auth")}
                className="px-4 py-2 rounded-full border border-white/20 text-sm hover:bg-white/5"
              >
                Sign in
              </button>
            )}
            <button
              onClick={() => router.push("/practice/sde-frontend")}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-sm font-medium"
            >
              Quick start
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-200 text-sm mb-4">
            <BookOpen className="w-4 h-4" />
            Free practice library · No login required
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            Mock interview templates
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl">
            Pick a role, practice out loud with AI, and get a shareable
            scorecard. Built for campus placements, job switchers, and weekly
            practice streaks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8">
          <Filter className="w-4 h-4 text-gray-400" />
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-full text-sm border transition ${
                category === c
                  ? "bg-white text-gray-900 border-white"
                  : "border-white/15 text-gray-300 hover:border-white/30"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((t, i) => (
            <motion.button
              key={t.slug}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => router.push(`/library/${t.slug}`)}
              className="text-left p-5 rounded-2xl border border-white/10 bg-white/5 hover:border-purple-400/40 hover:bg-white/[0.07] transition group"
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${t.gradient} flex items-center justify-center text-sm font-bold`}
                >
                  {t.category?.[0] || "P"}
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-purple-200">
                  {t.badge}
                </span>
              </div>
              <h2 className="text-lg font-semibold mb-1 group-hover:text-purple-200">
                {t.title}
              </h2>
              <p className="text-sm text-gray-400 line-clamp-2 mb-4">
                {t.seoDescription || t.jobDescription}
              </p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {t.duration} min · {t.questionList.length} Qs
                </span>
                <span className="text-purple-300 inline-flex items-center gap-1">
                  View <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </main>
    </div>
  );
}
