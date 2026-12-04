import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { categories } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import NewContestForm from "@/components/NewContestForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ایجاد مسابقه جدید | پروژه‌آزاد",
  description:
    "مسابقه برگزار کنید، طرح‌های فریلنسرها را بگیرید و برنده را انتخاب کنید.",
};

export default async function NewContestPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  const db = await getDb();
  const allCategories = await db.select().from(categories);

  return (
    <div className="max-w-[800px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <Link href="/contests" className="hover:text-[var(--brand)]">
          مسابقات
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)] font-medium">ایجاد مسابقه جدید</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">
          ایجاد مسابقه جدید
        </h1>
        <p className="text-sm text-[#64748B]">
          مسابقه بگذارید، طرح فریلنسرها را دریافت کنید و برنده را انتخاب
          کنید — جایزه توافقی خارج از سامانه و مستقیم به برنده پرداخت می‌شود.
        </p>
      </div>

      <NewContestForm categories={allCategories} />
    </div>
  );
}
