import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, projects, services, users } from "@/db/schema";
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
  title: "دسته‌بندی پروژه‌های فریلنسری | پروژه‌آزاد",
  description:
    "مشاهده ۸ دسته‌بندی تخصصی پروژه‌ها و خدمات فریلنسری در پروژه‌آزاد؛ بدون درصد معامله و با تسویه مستقیم.",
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
  const [allCategories, allProjects, allServices, allFreelancers] = await Promise.all([
    db.select().from(categories),
    db
      .select({ categoryId: projects.categoryId })
      .from(projects)
      .where(and(isNull(projects.deletedAt), eq(projects.isPrivate, 0))),
    db.select({ categoryId: services.categoryId }).from(services),
    db
      .select({ title: users.title, bio: users.bio })
      .from(users)
      .where(eq(users.role, "freelancer")),
  ]);

  const projCountMap = new Map<string, number>();
  for (const p of allProjects) {
    projCountMap.set(p.categoryId, (projCountMap.get(p.categoryId) || 0) + 1);
  }
  const srvCountMap = new Map<string, number>();
  for (const s of allServices) {
    srvCountMap.set(s.categoryId, (srvCountMap.get(s.categoryId) || 0) + 1);
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          دسته‌بندی‌های تخصصی پروژه‌آزاد
        </h1>
        <p className="text-sm text-[#64748B]">
          دسته مورد نظر خود را انتخاب کنید تا پروژه‌های باز، خدمات آماده و فریلنسرهای مرتبط را ببینید.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {allCategories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || FolderOpen;
          const projCount = projCountMap.get(cat.id) || 0;
          const srvCount = srvCountMap.get(cat.id) || 0;
          const kw = cat.name.split(" ")[0];
          const flCount = allFreelancers.filter(
            (f) => f.title?.includes(kw) || f.bio?.includes(kw)
          ).length;

          return (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-3 h-full hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-full bg-[#0F4C5C]/10 text-[#0F4C5C] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-base text-[#0F172A]">{cat.name}</h2>
                <p className="text-xs text-[#64748B] leading-6">{cat.description}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E2E8F0] text-[11px] font-bold">
                <span className="px-2 py-0.5 rounded-full bg-[#14B8A6]/15 text-[#0F4C5C]">
                  {projCount.toLocaleString("fa-IR")} پروژه
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#0F4C5C]/10 text-[#0F4C5C]">
                  {srvCount.toLocaleString("fa-IR")} خدمت
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#F59E0B]/15 text-[#B45309]">
                  {flCount.toLocaleString("fa-IR")} فریلنسر
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
