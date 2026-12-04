import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { and, eq, count } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, categories, proposals, users, agreements, invitations } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import ProposalForm from "@/components/ProposalForm";
import PrivateProjectInviteBanner from "@/components/PrivateProjectInviteBanner";
import DirectContact from "@/components/DirectContact";
import { Briefcase, Calendar, Tag } from "lucide-react";
import { getProjectStatusLabel } from "@/lib/status";
import { getAvatarUrl, getCategoryCoverUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const db = await getDb();
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!project) return { title: "پروژه یافت نشد | پروژه‌آزاد" };
  // A private project must not leak its title/description to strangers,
  // even through page metadata.
  if (project.isPrivate === 1) {
    const currentUser = await getCurrentUser();
    const isParty =
      currentUser?.id === project.employerId ||
      currentUser?.id === project.invitedFreelancerId ||
      currentUser?.role === "admin";
    if (!isParty) {
      return { title: "پروژه خصوصی | پروژه‌آزاد" };
    }
  }
  return {
    title: `${project.title} | پروژه‌آزاد`,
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

  const [[category], [employer], [{ value: proposalCount }], [agreement]] = await Promise.all([
    db.select().from(categories).where(eq(categories.id, project.categoryId)).limit(1),
    db
      .select({ id: users.id, name: users.name, city: users.city })
      .from(users)
      .where(eq(users.id, project.employerId))
      .limit(1),
    db.select({ value: count() }).from(proposals).where(eq(proposals.projectId, project.id)),
    db.select().from(agreements).where(eq(agreements.projectId, project.id)).limit(1),
  ]);

  // Private projects are visible only to the two parties (employer, invited
  // or agreed freelancer) and admins — strangers get a 404.
  const isEmployer = currentUser?.id === project.employerId;
  const isAcceptedFreelancer =
    Boolean(currentUser) && agreement?.freelancerId === currentUser?.id;
  const isInvitedFreelancer =
    Boolean(currentUser) &&
    project.isPrivate === 1 &&
    project.invitedFreelancerId === currentUser?.id;
  const isPrivateParty =
    project.isPrivate !== 1 ||
    isEmployer ||
    isAcceptedFreelancer ||
    isInvitedFreelancer ||
    currentUser?.role === "admin";
  if (!isPrivateParty) {
    notFound();
  }

  // Pending invitation for the invited freelancer, to answer in place.
  let pendingInvitation: { id: string } | null = null;
  if (isInvitedFreelancer && project.status === "open" && currentUser) {
    const [inv] = await db
      .select({ id: invitations.id })
      .from(invitations)
      .where(
        and(
          eq(invitations.projectId, project.id),
          eq(invitations.freelancerId, currentUser.id),
          eq(invitations.status, "pending")
        )
      )
      .limit(1);
    pendingInvitation = inv || null;
  }

  // Direct contact (Phase 1): only after a proposal is accepted (an
  // agreement exists) and only for the two parties — each sees the
  // OTHER party's phone. Guests and non-parties see nothing here.
  const counterpartyId =
    agreement && isEmployer
      ? agreement.freelancerId
      : agreement && isAcceptedFreelancer
        ? project.employerId
        : null;
  const [counterparty] = counterpartyId
    ? await db
        .select({ id: users.id, name: users.name, mobile: users.mobile })
        .from(users)
        .where(eq(users.id, counterpartyId))
        .limit(1)
    : [];

  let skills: string[] = [];
  try {
    skills = JSON.parse(project.skills || "[]");
  } catch {
    skills = [];
  }

  return (
    <div className="max-w-[1000px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--brand)]">خانه</Link>
        <span>/</span>
        <Link href="/projects" className="hover:text-[var(--brand)]">پروژه‌ها</Link>
        <span>/</span>
        <span className="text-[var(--ink)] font-medium truncate">{project.title}</span>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 space-y-6 shadow-editorial">
        <div className="relative w-full h-48 rounded-[12px] border border-[var(--border)] overflow-hidden">
          <Image
            src={getCategoryCoverUrl(category?.slug || project.categoryId)}
            alt={category?.name || project.title}
            fill
            sizes="(max-width: 1000px) 100vw, 936px"
            priority
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover"
          />
        </div>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-3">
            <h1 className="text-xl md:text-2xl font-extrabold text-[var(--ink)]">
              {project.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
              {category && (
                <Link
                  href={`/categories/${category.slug}`}
                  className="px-2.5 py-0.5 rounded-md bg-[var(--brand)]/10 text-[var(--brand)] font-medium"
                >
                  {category.name}
                </Link>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Image
                  src={getAvatarUrl(employer?.id || project.employerId)}
                  alt={employer?.name || "کارفرما"}
                  width={20}
                  height={20}
                  sizes="20px"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="w-5 h-5 rounded-full object-cover"
                />
                کارفرما: {employer?.name || "کاربر پروژه‌آزاد"}
              </span>
              <span>ثبت: {new Date(project.createdAt).toLocaleDateString("fa-IR")}</span>
              <span>مهلت: {new Date(project.deadline).toLocaleDateString("fa-IR")}</span>
              <span className="tabular-nums">
                پیشنهادها: {proposalCount.toLocaleString("fa-IR")}
              </span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--success)]/10 text-[var(--success)]">
            {getProjectStatusLabel(project.status)}
          </span>
          {/* Phase 5 — the project owner edits title / description / status. */}
          {isEmployer && (
            <Link
              href={`/projects/${project.id}/edit`}
              className="h-10 px-4 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--ink)] inline-flex items-center hover:bg-[var(--surface-muted)]"
            >
              ویرایش پروژه
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-[12px] bg-[var(--surface-muted)] border border-[var(--border)] text-sm">
          <div className="flex items-center gap-2 tabular-nums">
            <Briefcase className="w-4 h-4 text-[var(--brand)]" />
            <span className="text-[var(--muted)]">بودجه:</span>
            <span className="font-bold text-[var(--ink)]">
              {project.budgetMin.toLocaleString("fa-IR")} تا{" "}
              {project.budgetMax.toLocaleString("fa-IR")} تومان — بدون درصد
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--accent-interactive)]" />
            <span className="text-[var(--muted)] text-xs">
              اینجا پرداختی انجام نمی‌شود — قیمت را توافق می‌کنید و مستقیم با کارفرما تسویه می‌کنید.
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="font-bold text-base text-[var(--ink)]">توضیحات پروژه</h2>
          <p className="text-sm text-[var(--muted)] leading-8 whitespace-pre-line">
            {project.description}
          </p>
        </div>

        {skills.length > 0 && (
          <div className="space-y-2">
            <h2 className="font-bold text-sm text-[var(--ink)] flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-[var(--brand)]" />
              مهارت‌های مورد نیاز
            </h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-full text-xs bg-[var(--surface-muted)] text-[var(--ink)]"
                >
                  <bdi>{skill}</bdi>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {counterparty && (
        <DirectContact
          name={counterparty.name}
          roleLabel={isEmployer ? "فریلنسر" : "کارفرما"}
          mobile={counterparty.mobile}
          isLoggedIn
        />
      )}

      {pendingInvitation && (
        <PrivateProjectInviteBanner
          invitationId={pendingInvitation.id}
          projectTitle={project.title}
        />
      )}

      {project.status === "open" && project.isPrivate !== 1 && (
        <ProposalForm projectId={project.id} isLoggedIn={Boolean(currentUser)} />
      )}
    </div>
  );
}
