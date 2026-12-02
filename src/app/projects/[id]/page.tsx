import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, count } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, categories, proposals, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import ProposalForm from "@/components/ProposalForm";
import { Briefcase, Calendar, Tag } from "lucide-react";
import { getProjectStatusLabel } from "@/lib/status";
import { getCategoryCoverUrl } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const [db, currentUser] = await Promise.all([getDb(), getCurrentUser()]);
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!project) return { title: "پروژه یافت نشد | کارآزاد" };
  return {
    title: `${project.title} | کارآزاد`,
    description: project.description.slice(0, 150),
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [db, currentUser] = await Promise.all([getDb(), getCurrentUser()]);

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!project || project.deletedAt) {
    notFound();
  }

  const [[category], [employer], [{ value: proposalCount }]] = await Promise.all([
    db.select().from(categories).where(eq(categories.id, project.categoryId)).limit(1),
    db.select({ name: users.name, city: users.city }).from(users).where(eq(users.id, project.employerId)).limit(1),
    db.select({ value: count() }).from(proposals).where(eq(proposals.projectId, project.id)),
  ]);

  let skills: string[] = [];
  try {
    skills = JSON.parse(project.skills || "[]");
  } catch {
    skills = [];
  }

  return (
    <div className="max-w-[1000px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <Link href="/" className="hover:text-[#0F4C5C]">خانه</Link>
        <span>/</span>
        <Link href="/projects" className="hover:text-[#0F4C5C]">پروژه‌ها</Link>
        <span>/</span>
        <span className="text-[#0F172A] font-medium truncate">{project.title}</span>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-5 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <img
          src={getCategoryCoverUrl(category?.slug || project.categoryId)}
          alt={category?.name || project.title}
          className="w-full h-44 object-cover rounded-[10px] border border-[#E2E8F0]"
        />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A]">
              {project.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
              {category && (
                <Link
                  href={`/categories/${category.slug}`}
                  className="px-2.5 py-0.5 rounded-md bg-[#0F4C5C]/10 text-[#0F4C5C] font-medium"
                >
                  {category.name}
                </Link>
              )}
              <span>کارفرما: {employer?.name || "کاربر کارآزاد"}</span>
              <span>ثبت: {new Date(project.createdAt).toLocaleDateString("fa-IR")}</span>
              <span>مهلت: {new Date(project.deadline).toLocaleDateString("fa-IR")}</span>
              <span>پیشنهادها: {proposalCount.toLocaleString("fa-IR")}</span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#16A34A]/15 text-[#16A34A]">
            {getProjectStatusLabel(project.status)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] text-sm">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#0F4C5C]" />
            <span className="text-[#64748B]">بودجه توافقی:</span>
            <span className="font-bold text-[#0F172A]">
              {project.budgetMin.toLocaleString("fa-IR")} تا{" "}
              {project.budgetMax.toLocaleString("fa-IR")} تومان
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#14B8A6]" />
            <span className="text-[#64748B]">تسویه:</span>
            <span className="font-medium text-[#0F172A]">
              مستقیم و خارج از سامانه بین طرفین
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="font-bold text-base text-[#0F172A]">توضیحات پروژه</h2>
          <p className="text-sm text-[#64748B] leading-7 whitespace-pre-line">
            {project.description}
          </p>
        </div>

        {skills.length > 0 && (
          <div className="space-y-2">
            <h2 className="font-bold text-sm text-[#0F172A] flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-[#0F4C5C]" />
              مهارت‌های مورد نیاز
            </h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-full text-xs bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {project.status === "open" && (
        <ProposalForm projectId={project.id} isLoggedIn={Boolean(currentUser)} />
      )}
    </div>
  );
}
