import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import AdminClient from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پنل مدیر پروژه‌آزاد | پروژه‌آزاد",
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  if (user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-[#DC2626] mx-auto" />
          <h1 className="text-lg font-bold">دسترسی مخصوص مدیر سامانه</h1>
          <p className="text-sm text-[#64748B]">
            حساب شما دسترسی مدیریت ندارد.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex h-10 px-5 items-center justify-center rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold"
          >
            بازگشت به داشبورد
          </Link>
        </div>
      </div>
    );
  }

  return <AdminClient />;
}
