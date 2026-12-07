import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, isNull, or, gte } from "drizzle-orm";
import { getDb } from "@/db";
import { users, categories } from "@/db/schema";
import { buildSafeContainsFilter } from "@/lib/search";
import { Star, CheckCircle2, Search, ChevronRight, ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فریلنسرهای پروژه‌آزاد | استخدام مستقیم متخصصان",
  description:
    "مشاهده پروفایل، امتیاز و نمونه‌کارهای فریلنسرهای پروژه‌آزاد؛ همکاری مستقیم بدون درصد معامله.",
};

const PAGE_SIZE = 9;

export default async function FreelancersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; minRating?: string; category?: string; sort?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const minRating = sp.minRating ? Number(sp.minRating) : undefined;
  const categorySlug = sp.category?.trim() || "";
  const sort = sp.sort || "rating";
  const page = Math.max(1, Number(sp.page) || 1);

  const db = await getDb();
  let allCategories: (typeof categories.$inferSelect)[] = [];
  let allList: {
    id: string;
    name: string;
    title: string | null;
    bio: string | null;
    skills: string | null;
    ratingAvg: number;
    ratingCount: number;
    completedProjects: number;
    createdAt: string;
  }[] = [];
  let queryError = false;

  try {
    allCategories = await db.select().from(categories);
    const selectedCat = allCategories.find((c) => c.slug === categorySlug);

    const conditions = [
      eq(users.role, "freelancer"),
      eq(users.isBlocked, 0),
      isNull(users.deletedAt),
    ];

    if (q) {
      conditions.push(
        or(
          buildSafeContainsFilter(users.name, q),
          buildSafeContainsFilter(users.title, q),
          buildSafeContainsFilter(users.skills, q)
        )!
      );
    }
    if (selectedCat) {
      const keyword = selectedCat.name.split(" ")[0];
      conditions.push(
        or(
          buildSafeContainsFilter(users.title, keyword),
          buildSafeContainsFilter(users.bio, keyword)
        )!
      );
    }
    if (minRating && !Number.isNaN(minRating)) {
      conditions.push(gte(users.ratingAvg, minRating));
    }

    allList = await db
      .select({
        id: users.id,
        name: users.name,
        title: users.title,
        bio: users.bio,
        skills: users.skills,
        ratingAvg: users.ratingAvg,
        ratingCount: users.ratingCount,
        completedProjects: users.completedProjects,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(and(...conditions))
      .orderBy(
        sort === "projects"
          ? desc(users.completedProjects)
          : desc(users.ratingAvg),
        desc(users.completedProjects)
      );
  } catch (err) {
    console.error("FreelancersPage query error:", err);
    queryError = true;
  }

  const totalCount = allList.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const items = allList.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function buildUrl(nextPage: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (minRating) params.set("minRating", String(minRating));
    if (categorySlug) params.set("category", categorySlug);
    if (sort !== "rating") params.set("sort", sort);
    params.set("page", String(nextPage));
    return `/freelancers?${params.toString()}`;
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-[32px] font-extrabold text-[var(--ink)]">
          فریلنسرهای پروژه‌آزاد
        </h1>
        <p className="text-sm text-[var(--muted)] tabular-nums">
          {totalCount.toLocaleString("fa-IR")} فریلنسر فعال — دعوت مستقیم، بدون درصد معامله
        </p>
      </div>

      <form
        method="GET"
        action="/freelancers"
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 grid grid-cols-1 md:grid-cols-5 gap-3 shadow-editorial"
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--muted)] absolute start-3 top-3.5" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="نام، تخصص یا مهارت..."
            className="w-full h-11 ps-9 pe-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-sm focus:outline-none focus:border-[var(--brand)]"
          />
        </div>

        <select
          name="category"
          defaultValue={categorySlug}
          className="w-full h-11 px-3 rounded-[8px] border border-[var(--border)] text-sm bg-[var(--surface)] focus:outline-none focus:border-[var(--brand)]"
        >
          <option value="">همه دسته‌ها</option>
          {allCategories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          name="minRating"
          defaultValue={minRating ? String(minRating) : ""}
          className="w-full h-11 px-3 rounded-[8px] border border-[var(--border)] text-sm bg-[var(--surface)] focus:outline-none focus:border-[var(--brand)]"
        >
          <option value="">همه امتیازها</option>
          <option value="4.5">امتیاز ۴٫۵ به بالا</option>
          <option value="4">امتیاز ۴ به بالا</option>
        </select>

        <select
          name="sort"
          defaultValue={sort}
          className="w-full h-11 px-3 rounded-[8px] border border-[var(--border)] text-sm bg-[var(--surface)] focus:outline-none focus:border-[var(--brand)]"
        >
          <option value="rating">مرتب‌سازی: بالاترین امتیاز</option>
          <option value="projects">مرتب‌سازی: بیشترین پروژه موفق</option>
        </select>

        <button
          type="submit"
          className="h-11 px-5 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold hover:opacity-95"
        >
          جست‌وجو
        </button>
      </form>

      {queryError ? (
        <div className="bg-[var(--surface)] border border-red-300 rounded-[16px] p-8 text-center text-sm text-red-700">
          خطا در دریافت لیست فریلنسرها. لطفاً دوباره تلاش کنید.
        </div>
      ) : (
      <div className="max-w-[760px] mx-auto space-y-10">
        {items.map((fl) => {
          let skills: string[] = [];
          try {
            skills = JSON.parse(fl.skills || "[]");
          } catch {
            skills = [];
          }
          const extraSkills = Math.max(0, skills.length - 8);
          const bioText = fl.bio?.trim() || "";
          return (
            <article key={fl.id} className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <h2 className="font-bold text-base text-[var(--ink)] min-w-0">
                    <Link
                      href={`/freelancers/${fl.id}`}
                      className="text-[var(--brand)] hover:underline"
                    >
                      {fl.name}
                    </Link>
                  </h2>
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-interactive)] shrink-0" />
                  {fl.ratingAvg >= 4.9 && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--amber)]/15 text-[#92400E]">
                      فریلنسر برتر
                    </span>
                  )}
                </div>

                {!bioText && (
                  <p className="text-xs text-[var(--muted)] truncate">
                    {fl.title || "فریلنسر"}
                  </p>
                )}

                <div className="text-xs tabular-nums">
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--ink)]">
                    <Star className="w-3.5 h-3.5 fill-current text-[var(--amber)]" />
                    {fl.ratingAvg.toLocaleString("fa-IR")} ({fl.ratingCount.toLocaleString("fa-IR")} نظر کارفرما)
                  </span>
                </div>
              </div>

              {bioText && (
                <p className="text-sm text-[var(--muted)] line-clamp-3 leading-7">
                  {bioText}
                </p>
              )}

              <div className="text-xs text-[var(--muted)]">
                سابقه همکاری با سهراب کریمی
              </div>

              {skills.length > 0 && (
                <div className="text-xs text-[var(--ink)] leading-6 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  {skills.slice(0, 8).map((s, idx) => (
                    <span key={s} className="inline-flex items-center gap-1.5">
                      {idx > 0 && <span className="text-[var(--muted)]">•</span>}
                      <bdi>{s}</bdi>
                    </span>
                  ))}
                  {extraSkills > 0 && (
                    <span className="text-[var(--muted)] tabular-nums">
                      +{extraSkills.toLocaleString("fa-IR")}
                    </span>
                  )}
                </div>
              )}

              <div className="text-xs font-bold text-[var(--brand)]">
                نرخ: توافقی (تومان) — بدون درصد
              </div>

              <Link
                href={`/freelancers/${fl.id}`}
                className="h-10 w-full rounded-[8px] border border-[var(--brand)] text-[var(--brand)] text-xs font-bold inline-flex items-center justify-center hover:bg-[var(--brand)] hover:text-white transition-colors"
              >
                مشاهده پروفایل
              </Link>
            </article>
          );
        })}
      </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {currentPage > 1 && (
            <Link
              href={buildUrl(currentPage - 1)}
              className="h-10 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-medium inline-flex items-center gap-1"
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
              className="h-10 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-medium inline-flex items-center gap-1"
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
