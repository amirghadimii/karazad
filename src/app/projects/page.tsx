import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { and, desc, eq, isNull, like, or, gte, lte } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, categories, users, proposals } from "@/db/schema";
import { Briefcase, Clock, Search, ChevronRight, ChevronLeft } from "lucide-react";
import { getProjectStatusLabel } from "@/lib/status";
import { getAvatarUrl, getCategoryCoverUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";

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
        skills: projects.skills,
        budgetMin: projects.budgetMin,
        budgetMax: projects.budgetMax,
        deadline: projects.deadline,
        status: projects.status,
        createdAt: projects.createdAt,
        employerId: projects.employerId,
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
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-[32px] font-extrabold text-[var(--ink)]">
            پروژه‌های کارآزاد
          </h1>
          <p className="text-sm text-[var(--muted)] tabular-nums">
            {totalCount.toLocaleString("fa-IR")} پروژه ثبت‌شده — قیمت توافقی، بدون درصد معامله
          </p>
        </div>
        <Link
          href="/new-project"
          className="h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold inline-flex items-center justify-center shrink-0 hover:opacity-95"
        >
          ثبت پروژه جدید
        </Link>
      </div>

      <form
        method="GET"
        action="/projects"
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 grid grid-cols-1 md:grid-cols-5 gap-3 shadow-editorial"
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--muted)] absolute start-3 top-3.5" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="جست‌وجو در عنوان یا توضیح..."
            className="w-full h-11 ps-9 pe-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-sm focus:outline-none focus:border-[var(--brand)]"
          />
        </div>

        <select
          name="category"
          defaultValue={categorySlug}
          className="w-full h-11 px-3 rounded-[8px] border border-[var(--border)] text-sm bg-[var(--surface)] focus:outline-none focus:border-[var(--brand)]"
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
          className="w-full h-11 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-sm focus:outline-none focus:border-[var(--brand)]"
        />

        <select
          name="sort"
          defaultValue={sort}
          className="w-full h-11 px-3 rounded-[8px] border border-[var(--border)] text-sm bg-[var(--surface)] focus:outline-none focus:border-[var(--brand)]"
        >
          <option value="newest">جدیدترین</option>
          <option value="budget_desc">بیشترین بودجه</option>
          <option value="budget_asc">کمترین بودجه</option>
        </select>

        <button
          type="submit"
          className="h-11 px-5 rounded-[8px] bg-[var(--accent-interactive)] text-white text-sm font-bold hover:opacity-95"
        >
          اعمال فیلتر
        </button>
      </form>

      {items.length === 0 ? (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-8 text-center text-sm text-[var(--muted)]">
          پروژه‌ای با این فیلترها یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((proj) => {
            const cat = catMap.get(proj.categoryId);
            const isUrgent =
              new Date(proj.deadline).getTime() - Date.now() <= 15 * 86400000 &&
              proj.budgetMin >= 5000000;
            let skills: string[] = [];
            try {
              skills = JSON.parse(proj.skills || "[]");
            } catch {
              skills = [];
            }
            const propCount = propCountMap.get(proj.id) || 0;

            return (
              <div
                key={proj.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 flex flex-col justify-between gap-4 h-full shadow-editorial"
              >
                <div className="space-y-3">
                  <div className="relative w-full h-32 rounded-[12px] border border-[var(--border)] overflow-hidden">
                    <Image
                      src={getCategoryCoverUrl(cat?.slug || proj.categoryId)}
                      alt={cat?.name || proj.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      placeholder="blur"
                      blurDataURL={BLUR_DATA_URL}
                      className="object-cover"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/projects/${proj.id}`}
                      className="font-bold text-base text-[var(--brand)] hover:underline"
                    >
                      {proj.title}
                    </Link>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--success)]/10 text-[var(--success)]">
                      {getProjectStatusLabel(proj.status)}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--muted)] line-clamp-2 leading-6">
                    {proj.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {skills.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-0.5 rounded-md text-[11px] bg-[var(--surface-muted)] text-[var(--ink)]"
                      >
                        <bdi>{s}</bdi>
                      </span>
                    ))}
                    {isUrgent && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--danger)]/10 text-[var(--danger)]">
                        فوری
                      </span>
                    )}
                    {proj.budgetMax >= 15000000 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--amber)]/15 text-[#92400E]">
                        برجسته
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-[var(--border)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="inline-flex items-center gap-1 text-[var(--ink)] font-bold">
                      <Briefcase className="w-3.5 h-3.5 text-[var(--brand)]" />
                      {proj.budgetMin.toLocaleString("fa-IR")} تا{" "}
                      {proj.budgetMax.toLocaleString("fa-IR")} تومان{" "}
                      <span className="text-[var(--accent-interactive)] font-medium">
                        — بدون درصد
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                      <Clock className="w-3.5 h-3.5" />
                      {propCount.toLocaleString("fa-IR")} پیشنهاد • مهلت{" "}
                      {new Date(proj.deadline).toLocaleDateString("fa-IR")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                      <Image
                        src={getAvatarUrl(proj.employerId)}
                        alt={proj.employerName || "کارفرما"}
                        width={24}
                        height={24}
                        sizes="24px"
                        placeholder="blur"
                        blurDataURL={BLUR_DATA_URL}
                        className="w-6 h-6 rounded-full object-cover border border-[var(--border)]"
                      />
                      <span>{proj.employerName || "کارفرما"}</span>
                    </div>
                    <Link
                      href={`/projects/${proj.id}`}
                      className="h-9 px-4 rounded-[8px] border border-[var(--brand)] text-[var(--brand)] text-xs font-bold inline-flex items-center justify-center hover:bg-[var(--brand)] hover:text-white transition-colors"
                    >
                      مشاهده پروژه
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {currentPage > 1 && (
            <Link
              href={buildUrl(currentPage - 1)}
              className="h-9 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-medium inline-flex items-center gap-1"
            >
              <ChevronRight className="w-4 h-4" />
              قبلی
            </Link>
          )}
          <span className="text-xs text-[var(--muted)] px-3 tabular-nums">
            صفحه {currentPage.toLocaleString("fa-IR")} از{" "}
            {totalPages.toLocaleString("fa-IR")}
          </span>
          {currentPage < totalPages && (
            <Link
              href={buildUrl(currentPage + 1)}
              className="h-9 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-medium inline-flex items-center gap-1"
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
