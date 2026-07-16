import { NextResponse } from "next/server";
import {
  listPracticeCategories,
  listPracticeTemplates,
} from "@/lib/practice-templates";

/** Public catalog of practice templates for the library */
export async function GET() {
  const templates = listPracticeTemplates().map((t) => ({
    slug: t.slug,
    title: t.title,
    jobPosition: t.jobPosition,
    duration: t.duration,
    type: t.type,
    category: t.category,
    badge: t.badge,
    gradient: t.gradient,
    seoDescription: t.seoDescription,
    questionCount: t.questionList?.length || 0,
  }));

  return NextResponse.json({
    success: true,
    categories: listPracticeCategories(),
    templates,
  });
}
