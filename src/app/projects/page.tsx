import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, isNull, like, or, gte, lte } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, categories, users, proposals } from "@/db/schema";
import {
  Briefcase,
  Clock,
  Search,
  ChevronRight,
  ChevronLeft,
  Code2,
  FileText,
  Palette,
  TrendingUp,
  Compass,
  Mic,
  Sparkles,
} from "lucide-react";
import { getProjectStatusLabel } from "@/lib/status";
import { getCategoryCoverUrl } from "@/lib/media";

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

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پروژه‌های فریلنسری | کارآزاد",
  description:
    "جست‌وجو و مشاهده پروژه‌های باز در کارآزاد؛ ارسال پیشنهاد مستقیم و بدون درصد معامله.",
};

const PAGE_SIZE = 6;

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    minBudget?: string;
    maxBudget?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const categorySlug = sp.category?.trim() || "";
  const minBudget = sp.minBudget ? Number(sp.minBudget) : undefined;
  const maxBudget = sp.maxBudget ? Number(sp.maxBudget) : undefined;
  const sort = sp.sort || "newest";
  const page = Math.max(1, Number(sp.page) || 1);

  const db = await getDb();
  const allCategories = await db.select().from(categories);
  const selectedCategory = allCategories.find((c) => c.slug === categorySlug);

  const conditions = [isNull(projects.deletedAt)];
  if (q) {
    conditions.push(
      or(like(projects.title, `%${q}%`), like(projects.description, `%${q}%`))!
    );
  }
  if (selectedCategory) {
    conditions.push(eq(projects.categoryId, selectedCategory.id));
  }
  if (minBudget && !Number.isNaN(minBudget)) {
    conditions.push(gte(projects.budgetMax, minBudget));
  }
  if (maxBudget && !Number.isNaN(maxBudget)) {
    conditions.push(lte(projects.budgetMin, maxBudget));
  }

  const [allMatching, allProposals] = await Promise.all([
    db
      .select({
        id: projects.id,
        title: projects.title,
        description: projects.description,
        categoryId: projects.categoryId,
        budgetMin: projects.budgetMin,
        budgetMax: projects.budgetMax,
        deadline: projects.deadline,
        status: projects.status,
        createdAt: projects.createdAt,
        employerName: users.name,
      })
      .from(projects)
      .leftJoin(users, eq(projects.employerId, users.id))
      .where(and(...conditions))
      .orderBy(
        sort === "budget_desc"
          ? desc(projects.budgetMax)
          : sort === "budget_asc"
          ? projects.budgetMin
          : desc(projects.createdAt)
      ),
    db.select({ projectId: proposals.projectId }).from(proposals),
  ]);

  const propCountMap = new Map<string, number>();
  for (const p of allProposals) {
    propCountMap.set(p.projectId, (propCountMap.get(p.projectId) || 0) + 1);
  }

  const totalCount = allMatching.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const items = allMatching.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const catMap = new Map(allCategories.map((c) => [c.id, c]));

  function buildUrl(nextPage: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categorySlug) params.set("category", categorySlug);
    if (minBudget) params.set("minBudget", String(minBudget));
    if (maxBudget) params.set("maxBudget", String(maxBudget));
    if (sort !== "newest") params.set("sort", sort);
    params.set("page", String(nextPage));
    return `/projects?${params.toString()}`;
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
            پروژه‌های کارآزاد
          </h1>
          <p className="text-sm text-[#64748B]">
            {totalCount.toLocaleString("fa-IR")} پروژه یافت شد — تسویه مستقیم و بدون درصد معامله
          </p>
        </div>
        <Link
          href="/projects/new"
          className="h-11 px-5 rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold inline-flex items-center justify-center shrink-0"
        >
          ثبت پروژه جدید
        </Link>
      </div>

      <form
        method="GET"
        action="/projects"
        className="bg-white border border-[#E2E8F0] rounded-[12px] p-4 grid grid-cols-1 md:grid-cols-5 gap-3"
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute right-3 top-3.5" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="جست‌وجو در عنوان یا توضیح..."
            className="w-full h-11 pr-9 pl-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>

        <select
          name="category"
          defaultValue={categorySlug}
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
        >
          <option value="">همه دسته‌بندی‌ها</option>
          {allCategories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="minBudget"
          defaultValue={minBudget || ""}
          placeholder="حداقل بودجه (تومان)"
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />

        <select
          name="sort"
          defaultValue={sort}
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
        >
          <option value="newest">جدیدترین</option>
          <option value="budget_desc">بیشترین بودجه</option>
          <option value="budget_asc">کمترین بودجه</option>
        </select>

        <button
          type="submit"
          className="h-11 px-5 rounded-[10px] bg-[#14B8A6] text-white text-sm font-bold hover:opacity-95"
        >
          اعمال فیلتر
        </button>
      </form>

      {items.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-8 text-center text-sm text-[#64748B]">
          پروژه‌ای با این فیلترها یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((proj) => {
            const cat = catMap.get(proj.categoryId);
            const CatIcon = cat ? ICON_MAP[cat.icon] || Briefcase : Briefcase;
            const isUrgent =
              new Date(proj.deadline).getTime() - Date.now() <= 15 * 86400000 &&
              proj.budgetMin >= 5000000;
            const isPro = proj.budgetMax >= 20000000;
            return (
              <Link
                key={proj.id}
                href={`/projects/${proj.id}`}
                className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-3 h-full hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
              >
                <div className="space-y-3">
                  <img
                    src={getCategoryCoverUrl(cat?.slug || proj.categoryId)}
                    alt={cat?.name || proj.title}
                    className="w-full h-32 object-cover rounded-[10px] border border-[#E2E8F0]"
                  />
                  <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B]">
                      <span>ثبت: {new Date(proj.createdAt).toLocaleDateString("fa-IR")}</span>
                      <span>• مهلت: {new Date(proj.deadline).toLocaleDateString("fa-IR")}</span>
                      {cat && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0F4C5C]/10 text-[#0F4C5C] font-medium">
                          <CatIcon className="w-3 h-3" />
                          {cat.name}
                        </span>
                      )}
                      {isUrgent && (
                        <span className="px-2 py-0.5 rounded-full bg-[#DC2626]/10 text-[#DC2626] font-bold">
                          فوری
                        </span>
                      )}
                      {proj.budgetMax >= 15000000 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F59E0B]/15 text-[#B45309] font-bold">
                          برجسته
                        </span>
                      )}
                      {isPro && (
                        <span className="px-2 py-0.5 rounded-full bg-[#14B8A6]/15 text-[#0F4C5C] font-bold">
                          حرفه‌ای
                        </span>
                      )}
                    </div>
                    <h2 className="font-bold text-base text-[#0F172A]">
                      {proj.title}
                    </h2>
                  </div>
                  <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#16A34A]/15 text-[#16A34A]">
                    {getProjectStatusLabel(proj.status)}
                  </span>
                </div>

                <p className="text-xs text-[#64748B] line-clamp-2">
                  {proj.description}
                </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1 text-[#0F4C5C] font-bold">
                    <Briefcase className="w-3.5 h-3.5" />
                    {proj.budgetMin.toLocaleString("fa-IR")} تا{" "}
                    {proj.budgetMax.toLocaleString("fa-IR")} تومان
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {(propCountMap.get(proj.id) || 0).toLocaleString("fa-IR")} پیشنهاد • کارفرما: {proj.employerName || "کارفرما"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {currentPage > 1 && (
            <Link
              href={buildUrl(currentPage - 1)}
              className="h-9 px-3 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-medium inline-flex items-center gap-1"
            >
              <ChevronRight className="w-4 h-4" />
              قبلی
            </Link>
          )}
          <span className="text-xs text-[#64748B] px-3">
            صفحه {currentPage.toLocaleString("fa-IR")} از{" "}
            {totalPages.toLocaleString("fa-IR")}
          </span>
          {currentPage < totalPages && (
            <Link
              href={buildUrl(currentPage + 1)}
              className="h-9 px-3 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-medium inline-flex items-center gap-1"
            >
              بعدی
              <ChevronLeft className="w-4 h-4" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
