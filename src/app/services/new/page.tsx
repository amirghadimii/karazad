import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { categories } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import NewServiceForm from "@/components/NewServiceForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ثبت خدمت جدید | پروژه‌آزاد",
  description:
    "فریلنسرها خدمت آماده با قیمت ثابت و زمان تحویل مشخص ثبت می‌کنند.",
};

export default async function NewServicePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }
  if (user.role !== "freelancer") {
    redirect("/services");
  }

  const db = await getDb();
  const allCategories = await db.select().from(categories);

  return (
    <div className="max-w-[800px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <Link href="/services" className="hover:text-[var(--brand)]">
          خدمات آماده
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)] font-medium">ثبت خدمت جدید</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">
          ثبت خدمت جدید
        </h1>
        <p className="text-sm text-[#64748B]">
          خدمت آماده با قیمت ثابت تعریف کنید تا کارفرما مستقیم سفارش بدهد —
          بدون پیشنهاد و بدون درصد معامله.
        </p>
      </div>

      <NewServiceForm categories={allCategories} />
    </div>
  );
}
