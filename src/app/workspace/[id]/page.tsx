import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, agreements, messages, deliveries, reviews, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getProjectStatusLabel } from "@/lib/status";
import DirectContact from "@/components/DirectContact";
import { LazyWorkspaceClient as WorkspaceClient } from "@/components/DynamicClients";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "میزکار پروژه | پروژه‌آزاد",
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

  // Direct contact (Phase 1): after agreement, each party sees the OTHER
  // party's phone. Only fetched/shown when the viewer is a party.
  const counterpartyId = isEmployer
    ? agreement?.freelancerId
    : isFreelancer
      ? project.employerId
      : null;
  const [counterparty] = counterpartyId
    ? await db
        .select({ id: users.id, name: users.name, mobile: users.mobile })
        .from(users)
        .where(eq(users.id, counterpartyId))
        .limit(1)
    : [];

  const [projMessages, projDeliveries, myReview] = await Promise.all([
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
    // Phase 3: has the current user already rated the other party?
    db
      .select({ rating: reviews.rating, comment: reviews.comment })
      .from(reviews)
      .where(
        and(
          eq(reviews.projectId, project.id),
          eq(reviews.reviewerId, user.id)
        )
      )
      .limit(1),
  ]);

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-editorial">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg md:text-xl font-extrabold text-[var(--ink)]">
              میزکار: {project.title}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--brand)]/10 text-[var(--brand)]">
              {getProjectStatusLabel(project.status)}
            </span>
          </div>
          <p className="text-xs text-[var(--muted)] tabular-nums">
            مبلغ توافقی:{" "}
            {agreement
              ? `${agreement.agreedAmount.toLocaleString("fa-IR")} تومان (بدون درصد)`
              : "توافقی (بدون درصد)"}{" "}
            — اینجا پرداختی انجام نمی‌شود؛ تسویه مستقیم بین طرفین است.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="h-10 px-4 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-medium inline-flex items-center hover:bg-[var(--surface-muted)]"
        >
          بازگشت به داشبورد
        </Link>
      </div>

      {counterparty && (
        <DirectContact
          name={counterparty.name}
          roleLabel={isEmployer ? "فریلنسر" : "کارفرما"}
          mobile={counterparty.mobile}
          isLoggedIn
        />
      )}

      <WorkspaceClient
        projectId={project.id}
        projectStatus={project.status}
        revisionCount={project.revisionCount}
        currentUserId={user.id}
        isEmployer={isEmployer}
        isFreelancer={isFreelancer}
        counterpartyId={counterparty?.id ?? null}
        counterpartyName={counterparty?.name ?? null}
        counterpartyRoleLabel={isEmployer ? "فریلنسر" : "کارفرما"}
        existingReview={myReview[0] ?? null}
        initialMessages={projMessages}
        initialDeliveries={projDeliveries}
      />
    </div>
  );
}
