import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { categories } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import NewProjectForm from "@/components/NewProjectForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ثبت پروژه جدید | پروژه‌آزاد",
  description: "ثبت پروژه رایگان در پروژه‌آزاد؛ بدون درصد معامله و با تسویه مستقیم.",
};

export default async function NewProjectPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  const db = await getDb();
  const allCategories = await db.select().from(categories);

  return (
    <div className="max-w-[800px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">ثبت پروژه جدید</h1>
        <p className="text-sm text-[#64748B]">
          ثبت پروژه کاملاً رایگان است و هیچ درصدی از معامله کسر نمی‌شود.
        </p>
      </div>
      <NewProjectForm categories={allCategories} />
    </div>
  );
}
