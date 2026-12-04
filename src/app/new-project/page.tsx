import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import NewProjectForm from "@/components/NewProjectForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ثبت پروژه جدید | پروژه‌آزاد",
  description: "ثبت پروژه رایگان در پروژه‌آزاد؛ بدون درصد معامله و با تسویه مستقیم.",
};

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ freelancer?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  const sp = await searchParams;
  const db = await getDb();
  const allCategories = await db.select().from(categories);

  // Prefill a private project for one freelancer (linked from the invite
  // dialog on the freelancer's public profile).
  let initialFreelancer: {
    id: string;
    name: string;
    title: string | null;
  } | null = null;
  if (sp.freelancer && sp.freelancer !== user.id) {
    const [freelancer] = await db
      .select({
        id: users.id,
        name: users.name,
        title: users.title,
        role: users.role,
        isBlocked: users.isBlocked,
        deletedAt: users.deletedAt,
      })
      .from(users)
      .where(eq(users.id, sp.freelancer))
      .limit(1);
    if (
      freelancer &&
      freelancer.role === "freelancer" &&
      freelancer.isBlocked === 0 &&
      !freelancer.deletedAt
    ) {
      initialFreelancer = {
        id: freelancer.id,
        name: freelancer.name,
        title: freelancer.title,
      };
    }
  }

  return (
    <div className="max-w-[800px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">ثبت پروژه جدید</h1>
        <p className="text-sm text-[#64748B]">
          ثبت پروژه کاملاً رایگان است و هیچ درصدی از معامله کسر نمی‌شود.
        </p>
      </div>
      <NewProjectForm categories={allCategories} initialFreelancer={initialFreelancer} />
    </div>
  );
}
