import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { and, desc, eq, like, or } from "drizzle-orm";
import { getDb } from "@/db";
import { services, users, categories } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { Package, User, Tag, Search } from "lucide-react";
import { getCategoryCoverUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فروشگاه خدمات آماده | پروژه‌آزاد",
  description:
    "سفارش مستقیم خدمات آماده فریلنسری بدون نیاز به ارسال پیشنهاد و بدون درصد معامله.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const categorySlug = sp.category?.trim() || "";
  const sort = sp.sort || "newest";

  const db = await getDb();
  const currentUser = await getCurrentUser();
  const allCategories = await db.select().from(categories);
  const selectedCat = allCategories.find((c) => c.slug === categorySlug);

  const conditions = [];
  if (q) {
    conditions.push(
      or(like(services.title, `%${q}%`), like(services.description, `%${q}%`))!
    );
  }
  if (selectedCat) {
    conditions.push(eq(services.categoryId, selectedCat.id));
  }

  const list = await db
    .select({
      id: services.id,
      title: services.title,
      description: services.description,
      price: services.price,
      deliveryDays: services.deliveryDays,
      createdAt: services.createdAt,
      sellerName: users.name,
      categoryId: services.categoryId,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(services)
    .leftJoin(users, eq(services.freelancerId, users.id))
    .leftJoin(categories, eq(services.categoryId, categories.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(
      sort === "price_asc"
        ? services.price
        : sort === "price_desc"
        ? desc(services.price)
        : desc(services.createdAt)
    );

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
            خدمات آماده پروژه‌آزاد
          </h1>
          <p className="text-sm text-[#64748B]">
            سفارش مستقیم و ورود به میزکار، بدون نیاز به ارسال پیشنهاد و بدون درصد معامله.
          </p>
        </div>
        {/* Phase 5 — freelancers create a service from here. */}
        {currentUser?.role === "freelancer" && (
          <Link
            href="/services/new"
            className="h-11 px-5 rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold inline-flex items-center justify-center shrink-0"
          >
            ثبت خدمت جدید
          </Link>
        )}
      </div>

      <form
        method="GET"
        action="/services"
        className="bg-white border border-[#E2E8F0] rounded-[12px] p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute right-3 top-3.5" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="جست‌وجو در خدمات..."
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
          name="sort"
          defaultValue={sort}
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
        >
          <option value="newest">جدیدترین</option>
          <option value="price_asc">ارزان‌ترین</option>
          <option value="price_desc">گران‌ترین</option>
        </select>
        <button
          type="submit"
          className="h-11 px-5 rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold hover:opacity-95"
        >
          اعمال فیلتر
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((s) => (
          <Link
            key={s.id}
            href={`/services/${s.id}`}
            className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-4 h-full hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
          >
            <div className="space-y-3">
              <div className="relative w-full h-32 rounded-[10px] border border-[#E2E8F0] overflow-hidden">
                <Image
                  src={getCategoryCoverUrl(s.categorySlug || s.categoryId)}
                  alt={s.categoryName || s.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0F4C5C]/10 text-[#0F4C5C] font-medium">
                  <Tag className="w-3 h-3" />
                  {s.categoryName || "تخصصی"}
                </span>
                <span className="inline-flex items-center gap-1 text-[#64748B]">
                  <User className="w-3 h-3" />
                  {s.sellerName || "فریلنسر پروژه‌آزاد"}
                </span>
              </div>
              <h2 className="font-bold text-base text-[#0F172A]">{s.title}</h2>
              <p className="text-xs text-[#64748B] line-clamp-2">{s.description}</p>
            </div>
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#14B8A6]">
              <span>
                قیمت: {s.price.toLocaleString("fa-IR")} تومان (توافقی)
              </span>
              <span className="text-[11px] font-normal text-[#64748B]">
                تحویل {s.deliveryDays.toLocaleString("fa-IR")} روزه • ثبت:{" "}
                {new Date(s.createdAt).toLocaleDateString("fa-IR")}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
