import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { and, desc, eq, like, or } from "drizzle-orm";
import { getDb } from "@/db";
import { contests, users } from "@/db/schema";
import { Award, Calendar, Clock, Search } from "lucide-react";
import { getCategoryCoverUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مسابقات طراحی و خلاقیت | پروژه‌آزاد",
  description:
    "شرکت در مسابقات پروژه‌آزاد و ارسال طرح؛ جایزه توافقی خارج از سامانه و مستقیم به برنده پرداخت می‌شود.",
};

function formatFaDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("fa-IR");
  } catch {
    return iso.slice(0, 10);
  }
}

export default async function ContestsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const statusFilter = sp.status?.trim() || "";

  const conditions = [];
  if (q) {
    conditions.push(
      or(like(contests.title, `%${q}%`), like(contests.description, `%${q}%`))!
    );
  }
  if (statusFilter === "open" || statusFilter === "completed") {
    conditions.push(eq(contests.status, statusFilter));
  }

  const db = await getDb();
  const list = await db
    .select({
      id: contests.id,
      title: contests.title,
      categoryId: contests.categoryId,
      description: contests.description,
      prizeAmount: contests.prizeAmount,
      deadline: contests.deadline,
      status: contests.status,
      createdAt: contests.createdAt,
      organizerName: users.name,
    })
    .from(contests)
    .leftJoin(users, eq(contests.employerId, users.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(contests.createdAt));

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
            مسابقات پروژه‌آزاد
          </h1>
          <p className="text-sm text-[#64748B]">
            طرح خود را ارسال کنید — جایزه توافقی خارج از سامانه و بدون درصد معامله پرداخت می‌شود.
          </p>
        </div>
        <Link
          href="/contests/new"
          className="h-11 px-5 rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold inline-flex items-center justify-center shrink-0"
        >
          ایجاد مسابقه جدید
        </Link>
      </div>

      <form
        method="GET"
        action="/contests"
        className="bg-white border border-[#E2E8F0] rounded-[12px] p-4 grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute right-3 top-3.5" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="جست‌وجو در مسابقات..."
            className="w-full h-11 pr-9 pl-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
        <select
          name="status"
          defaultValue={statusFilter}
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
        >
          <option value="">همه وضعیت‌ها</option>
          <option value="open">باز</option>
          <option value="completed">تکمیل‌شده</option>
        </select>
        <button
          type="submit"
          className="h-11 px-5 rounded-[10px] bg-[#14B8A6] text-white text-sm font-bold hover:opacity-95"
        >
          فیلتر
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((c) => {
          const daysLeft = Math.max(
            0,
            Math.ceil((new Date(c.deadline).getTime() - Date.now()) / 86400000)
          );
          return (
            <Link
              key={c.id}
              href={`/contests/${c.id}`}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-3 h-full hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
            >
              <div className="space-y-3">
                <div className="relative w-full h-32 rounded-[10px] border border-[#E2E8F0] overflow-hidden">
                  <Image
                    src={getCategoryCoverUrl(c.categoryId)}
                    alt={c.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover"
                  />
                </div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-bold text-base text-[#0F172A]">{c.title}</h2>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      c.status === "open"
                        ? "bg-[#16A34A]/15 text-[#16A34A]"
                        : "bg-[#64748B]/15 text-[#64748B]"
                    }`}
                  >
                    {c.status === "open" ? "باز" : "تکمیل‌شده"}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] line-clamp-2">{c.description}</p>
              </div>
              <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-[#F59E0B]">
                    <Award className="w-4 h-4" />
                    جایزه توافقی: {c.prizeAmount.toLocaleString("fa-IR")} تومان
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#0F4C5C] font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    {c.status === "open"
                      ? `${daysLeft.toLocaleString("fa-IR")} روز باقی‌مانده`
                      : "پایان‌یافته"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    شروع: {formatFaDate(c.createdAt)}
                  </span>
                  <span>پایان: {formatFaDate(c.deadline)}</span>
                  <span>برگزارکننده: {c.organizerName || "کارفرما"}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
