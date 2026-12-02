import type { Metadata } from "next";
import Link from "next/link";
import { isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, projects } from "@/db/schema";
import {
  FolderOpen,
  Code2,
  FileText,
  Palette,
  TrendingUp,
  Briefcase,
  Compass,
  Mic,
  Sparkles,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دسته‌بندی پروژه‌های فریلنسری | کارآزاد",
  description:
    "مشاهده ۸ دسته‌بندی تخصصی پروژه‌ها و خدمات فریلنسری در کارآزاد؛ بدون درصد معامله و با تسویه مستقیم.",
};

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Code2,
  FileText,
  Palette,
  TrendingUp,
  Briefcase,
  Compass,
  Mic,
  Sparkles,
};

export default async function CategoriesIndexPage() {
  const db = await getDb();
  const [allCategories, allProjects] = await Promise.all([
    db.select().from(categories),
    db
      .select({ categoryId: projects.categoryId })
      .from(projects)
      .where(isNull(projects.deletedAt)),
  ]);

  const countMap = new Map<string, number>();
  for (const p of allProjects) {
    countMap.set(p.categoryId, (countMap.get(p.categoryId) || 0) + 1);
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          دسته‌بندی‌های تخصصی کارآزاد
        </h1>
        <p className="text-sm text-[#64748B]">
          دسته مورد نظر خود را انتخاب کنید تا پروژه‌های باز و خدمات آماده مرتبط را ببینید.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {allCategories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || FolderOpen;
          const projCount = countMap.get(cat.id) || 0;
          return (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-3 hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-[#0F4C5C]/10 text-[#0F4C5C] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#14B8A6]/15 text-[#0F4C5C]">
                  {projCount.toLocaleString("fa-IR")} پروژه
                </span>
              </div>
              <h2 className="font-bold text-base text-[#0F172A]">{cat.name}</h2>
              <p className="text-xs text-[#64748B] leading-6">{cat.description}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
