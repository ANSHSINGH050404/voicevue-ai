import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getPracticeTemplate,
  listPracticeTemplates,
} from "@/lib/practice-templates";

export function generateStaticParams() {
  return listPracticeTemplates().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const t = getPracticeTemplate(slug);
  if (!t) return { title: "Practice | VoiceVue AI" };
  return {
    title: t.seoTitle || `${t.title} | VoiceVue AI`,
    description: t.seoDescription || t.jobDescription,
    openGraph: {
      title: t.seoTitle || t.title,
      description: t.seoDescription || t.jobDescription,
    },
  };
}

export default async function LibrarySlugPage({ params }) {
  const { slug } = await params;
  const t = getPracticeTemplate(slug);
  if (!t) notFound();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <Link
          href="/library"
          className="text-sm text-purple-300 hover:text-purple-200 mb-6 inline-block"
        >
          ← All templates
        </Link>

        <div className="mb-2">
          <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-purple-200">
            {t.category} · {t.badge}
          </span>
        </div>
        <h1 className="text-4xl font-bold mb-3">{t.title}</h1>
        <p className="text-gray-300 text-lg mb-6">{t.jobDescription}</p>

        <div className="flex flex-wrap gap-3 text-sm text-gray-400 mb-8">
          <span className="px-3 py-1 rounded-full border border-white/10">
            {t.duration} minutes
          </span>
          <span className="px-3 py-1 rounded-full border border-white/10">
            {t.type}
          </span>
          <span className="px-3 py-1 rounded-full border border-white/10">
            {t.questionList.length} questions
          </span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Sample questions</h2>
          <ol className="space-y-3 list-decimal list-inside text-gray-300">
            {t.questionList.map((q, i) => (
              <li key={i}>
                <span className="text-white">{q.question}</span>
                <span className="ml-2 text-xs text-gray-500">({q.type})</span>
              </li>
            ))}
          </ol>
        </div>

        {t.tips?.length > 0 && (
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 mb-8">
            <h2 className="text-lg font-semibold text-emerald-300 mb-3">
              Tips before you start
            </h2>
            <ul className="space-y-2 text-sm text-gray-300">
              {t.tips.map((tip, i) => (
                <li key={i}>• {tip}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href={`/practice/${t.slug}`}
            className="inline-flex justify-center items-center px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 font-semibold shadow-lg shadow-purple-500/30"
          >
            Start free voice mock
          </Link>
          <Link
            href="/auth"
            className="inline-flex justify-center items-center px-6 py-3 rounded-full border border-white/20 hover:bg-white/5"
          >
            Save progress with an account
          </Link>
        </div>
      </div>
    </div>
  );
}
