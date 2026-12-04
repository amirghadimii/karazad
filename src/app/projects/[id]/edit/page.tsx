import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import ProjectEditForm from "@/components/ProjectEditForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ویرایش پروژه | پروژه‌آزاد",
};

export default async function ProjectEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  const { id } = await params;
  const db = await getDb();
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  // Only the project owner may edit it; anyone else gets a 404 (same
  // behaviour as the PATCH API's 403, without leaking the project's
  // existence to strangers).
  if (!project || project.deletedAt || project.employerId !== user.id) {
    notFound();
  }

  return (
    <div className="max-w-[800px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <Link href={`/projects/${project.id}`} className="hover:text-[var(--brand)]">
          پروژه
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)] font-medium">ویرایش پروژه</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">ویرایش پروژه</h1>
        <p className="text-sm text-[#64748B]">
          عنوان، توضیحات و وضعیت پروژه «{project.title}» را تغییر دهید.
        </p>
      </div>

      <ProjectEditForm
        projectId={project.id}
        initialTitle={project.title}
        initialDescription={project.description}
        initialStatus={project.status}
      />
    </div>
  );
}
