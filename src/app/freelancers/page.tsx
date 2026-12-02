import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, isNull, like, or, gte } from "drizzle-orm";
import { getDb } from "@/db";
import { users, categories } from "@/db/schema";
import { getAvatarUrl } from "@/lib/media";
import { Star, MapPin, CheckCircle2, Search, ChevronRight, ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فریلنسرهای کارآزاد | استخدام مستقیم متخصصان",
  description:
    "مشاهده پروفایل، امتیاز و نمونه‌کارهای فریلنسرهای کارآزاد؛ همکاری مستقیم بدون درصد معامله.",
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
  const allCategories = await db.select().from(categories);
  const selectedCat = allCategories.find((c) => c.slug === categorySlug);

  const conditions = [
    eq(users.role, "freelancer"),
    eq(users.isBlocked, 0),
    isNull(users.deletedAt),
  ];

  if (q) {
    conditions.push(
      or(
        like(users.name, `%${q}%`),
        like(users.title, `%${q}%`),
        like(users.skills, `%${q}%`)
      )!
    );
  }
  if (selectedCat) {
    const keyword = selectedCat.name.split(" ")[0];
    conditions.push(
      or(like(users.title, `%${keyword}%`), like(users.bio, `%${keyword}%`))!
    );
  }
  if (minRating && !Number.isNaN(minRating)) {
    conditions.push(gte(users.ratingAvg, minRating));
  }

  const allList = await db
    .select({
      id: users.id,
      name: users.name,
      title: users.title,
      city: users.city,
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
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          فریلنسرهای کارآزاد
        </h1>
        <p className="text-sm text-[#64748B]">
          {totalCount.toLocaleString("fa-IR")} فریلنسر فعال — دعوت مستقیم بدون درصد معامله
        </p>
      </div>

      <form
        method="GET"
        action="/freelancers"
        className="bg-white border border-[#E2E8F0] rounded-[12px] p-4 grid grid-cols-1 md:grid-cols-5 gap-3"
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute right-3 top-3.5" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="نام، تخصص یا مهارت..."
            className="w-full h-11 pr-9 pl-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>

        <select
          name="category"
          defaultValue={categorySlug}
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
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
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
        >
          <option value="">همه امتیازها</option>
          <option value="4.5">امتیاز ۴٫۵ به بالا</option>
          <option value="4">امتیاز ۴ به بالا</option>
        </select>

        <select
          name="sort"
          defaultValue={sort}
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
        >
          <option value="rating">مرتب‌سازی: بالاترین امتیاز</option>
          <option value="projects">مرتب‌سازی: بیشترین پروژه موفق</option>
        </select>

        <button
          type="submit"
          className="h-11 px-5 rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold hover:opacity-95"
        >
          جست‌وجو
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((fl) => {
          let skills: string[] = [];
          try {
            skills = JSON.parse(fl.skills || "[]");
          } catch {
            skills = [];
          }
          return (
            <div
              key={fl.id}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-4 h-full shadow-[0_1px_3px_rgba(15,23,42,.08)]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={getAvatarUrl(fl.id)}
                      alt={fl.name}
                      className="w-11 h-11 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="font-bold text-base text-[#0F172A] truncate">{fl.name}</h2>
                      <p className="text-xs text-[#64748B] truncate">{fl.title || "فریلنسر"}</p>
                    </div>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F59E0B]/15 text-[#B45309] text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {fl.ratingAvg.toLocaleString("fa-IR")} ({fl.ratingCount.toLocaleString("fa-IR")} نظر)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                  {fl.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {fl.city}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                    {fl.completedProjects.toLocaleString("fa-IR")} پروژه موفق
                  </span>
                  <span>عضویت: {new Date(fl.createdAt).toLocaleDateString("fa-IR")}</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {skills.slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-md text-xs bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <Link
                href={`/freelancers/${fl.id}`}
                className="h-10 w-full rounded-[10px] border border-[#0F4C5C] text-[#0F4C5C] text-xs font-bold inline-flex items-center justify-center hover:bg-[#0F4C5C] hover:text-white transition-colors"
              >
                مشاهده پروفایل
              </Link>
            </div>
          );
        })}
      </div>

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
