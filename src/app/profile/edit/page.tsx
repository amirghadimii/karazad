import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ProfileEditForm from "@/components/ProfileEditForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ویرایش پروفایل | پروژه‌آزاد",
  description: "ویرایش عنوان شغلی، درباره من، مهارت‌ها و تصویر پروفایل.",
};

export default async function ProfileEditPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  let skills: string[] = [];
  try {
    skills = JSON.parse(user.skills || "[]");
  } catch {
    skills = [];
  }

  return (
    <div className="max-w-[800px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <Link href="/dashboard" className="hover:text-[var(--brand)]">
          داشبورد
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)] font-medium">ویرایش پروفایل</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">ویرایش پروفایل</h1>
        <p className="text-sm text-[#64748B]">
          این اطلاعات در پروفایل عمومی شما نمایش داده می‌شود.
        </p>
      </div>

      <ProfileEditForm
        userId={user.id}
        initial={{
          name: user.name,
          title: user.title || "",
          bio: user.bio || "",
          city: user.city || "",
          skills,
          avatar: user.avatar || null,
        }}
      />
    </div>
  );
}
