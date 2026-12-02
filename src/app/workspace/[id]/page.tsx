import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, agreements, messages, deliveries } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getProjectStatusLabel } from "@/lib/status";
import WorkspaceClient from "@/components/WorkspaceClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "میزکار پروژه | کارآزاد",
};

export default async function WorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  const { id } = await params;
  const db = await getDb();

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!project || project.deletedAt) {
    notFound();
  }

  const [agreement] = await db
    .select()
    .from(agreements)
    .where(eq(agreements.projectId, project.id))
    .limit(1);

  const isEmployer = project.employerId === user.id;
  const isFreelancer = agreement?.freelancerId === user.id;

  const [projMessages, projDeliveries] = await Promise.all([
    db
      .select()
      .from(messages)
      .where(eq(messages.projectId, project.id))
      .orderBy(asc(messages.createdAt)),
    db
      .select()
      .from(deliveries)
      .where(eq(deliveries.projectId, project.id))
      .orderBy(asc(deliveries.createdAt)),
  ]);

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-lg md:text-xl font-extrabold text-[#0F172A]">
              میزکار: {project.title}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F4C5C]/10 text-[#0F4C5C]">
              {getProjectStatusLabel(project.status)}
            </span>
          </div>
          <p className="text-xs text-[#64748B]">
            مبلغ توافقی:{" "}
            {agreement
              ? `${agreement.agreedAmount.toLocaleString("fa-IR")} تومان`
              : "توافقی"}{" "}
            — تسویه خارج از سامانه و بین طرفین
          </p>
        </div>
        <Link
          href="/dashboard"
          className="h-9 px-4 rounded-[8px] border border-[#E2E8F0] text-xs font-medium inline-flex items-center"
        >
          بازگشت به داشبورد
        </Link>
      </div>

      <WorkspaceClient
        projectId={project.id}
        projectStatus={project.status}
        revisionCount={project.revisionCount}
        currentUserId={user.id}
        isEmployer={isEmployer}
        isFreelancer={isFreelancer}
        initialMessages={projMessages}
        initialDeliveries={projDeliveries}
      />
    </div>
  );
}
