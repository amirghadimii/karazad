import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, proposals, invitations, notifications, agreements, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isGoogleOAuthConfigured } from "@/lib/google-auth";
import { getProjectStatusLabel } from "@/lib/status";
import { getAvatarUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";
import LogoutButton from "@/components/LogoutButton";
import GoogleLinkButton from "@/components/GoogleLinkButton";
import ProposalOwnerActions from "@/components/ProposalOwnerActions";
import InvitationList, { type InvitationView } from "@/components/InvitationList";
import { Bell, Briefcase, Mail, FileText, ShieldCheck, MessageSquare } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "داشبورد کاربری | پروژه‌آزاد",
  description: "مدیریت پروژه‌ها، پیشنهادها، دعوت‌ها و اعلان‌ها در پروژه‌آزاد.",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  const db = await getDb();

  const [myProjects, myProposals, myInvitations, myNotifications, myAgreements] =
    await Promise.all([
      user.role === "employer"
        ? db
            .select()
            .from(projects)
            .where(eq(projects.employerId, user.id))
            .orderBy(desc(projects.createdAt))
        : Promise.resolve([]),
      user.role === "freelancer"
        ? db
            .select({
              id: proposals.id,
              projectId: proposals.projectId,
              amount: proposals.amount,
              durationDays: proposals.durationDays,
              message: proposals.message,
              status: proposals.status,
              createdAt: proposals.createdAt,
              projectTitle: projects.title,
              projectStatus: projects.status,
            })
            .from(proposals)
            .leftJoin(projects, eq(proposals.projectId, projects.id))
            .where(eq(proposals.freelancerId, user.id))
            .orderBy(desc(proposals.createdAt))
        : Promise.resolve([]),
      db
        .select()
        .from(invitations)
        .where(
          user.role === "employer"
            ? eq(invitations.employerId, user.id)
            : eq(invitations.freelancerId, user.id)
        )
        .orderBy(desc(invitations.createdAt)),
      db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, user.id))
        .orderBy(desc(notifications.createdAt)),
      db
        .select()
        .from(agreements)
        .where(
          user.role === "employer"
            ? eq(agreements.employerId, user.id)
            : eq(agreements.freelancerId, user.id)
        )
        .orderBy(desc(agreements.createdAt)),
    ]);

  let receivedProposals: Array<typeof proposals.$inferSelect> = [];
  if (user.role === "employer" && myProjects.length > 0) {
    const projectIds = myProjects.map((p) => p.id);
    receivedProposals = await db
      .select()
      .from(proposals)
      .where(inArray(proposals.projectId, projectIds))
      .orderBy(desc(proposals.createdAt));
  }

  // Enrich invitations with the project title and the other party's name so
  // the freelancer can answer them from the dashboard.
  let invitationViews: InvitationView[] = [];
  if (myInvitations.length > 0) {
    const invProjectIds = [...new Set(myInvitations.map((i) => i.projectId))];
    const invUserIds = [
      ...new Set(
        myInvitations.map((i) =>
          user.role === "employer" ? i.freelancerId : i.employerId
        )
      ),
    ];
    const [invProjects, invUsers] = await Promise.all([
      db
        .select({ id: projects.id, title: projects.title, status: projects.status })
        .from(projects)
        .where(inArray(projects.id, invProjectIds)),
      db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(inArray(users.id, invUserIds)),
    ]);
    const projectMap = new Map(invProjects.map((p) => [p.id, p]));
    const userMap = new Map(invUsers.map((u) => [u.id, u.name]));
    invitationViews = myInvitations.map((inv) => ({
      id: inv.id,
      message: inv.message,
      status: inv.status,
      createdAt: inv.createdAt,
      projectId: inv.projectId,
      projectTitle: projectMap.get(inv.projectId)?.title || "پروژه",
      projectStatus: projectMap.get(inv.projectId)?.status || "",
      otherName:
        userMap.get(
          user.role === "employer" ? inv.freelancerId : inv.employerId
        ) || "کاربر پروژه‌آزاد",
    }));
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-editorial">
        <div className="flex items-center gap-4">
          <Image
            src={getAvatarUrl(user.id, user.avatar)}
            alt={user.name}
            width={56}
            height={56}
            sizes="56px"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="w-14 h-14 rounded-full object-cover border border-[var(--border)] shrink-0"
          />
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-extrabold text-[var(--ink)]">
              سلام، {user.name}
            </h1>
            <p className="text-xs text-[var(--muted)]">
              نقش:{" "}
              {user.role === "admin"
                ? "مدیر سامانه"
                : user.role === "employer"
                ? "کارفرما"
                : "فریلنسر"}{" "}
              —{" "}
              <bdi dir="ltr">
                {user.username ? `@${user.username}` : user.mobile ?? ""}
              </bdi>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <GoogleLinkButton
            linked={Boolean(user.googleSub)}
            configured={isGoogleOAuthConfigured()}
          />
          <Link
            href="/profile/edit"
            className="h-10 px-4 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--ink)] inline-flex items-center gap-1.5 hover:bg-[var(--surface-muted)]"
          >
            ویرایش پروفایل
          </Link>
          <Link
            href="/messages"
            className="h-10 px-4 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--ink)] inline-flex items-center gap-1.5 hover:bg-[var(--surface-muted)]"
          >
            <MessageSquare className="w-4 h-4 text-[var(--brand)]" />
            صندوق پیام‌ها
          </Link>
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="h-10 px-4 rounded-[8px] bg-[var(--brand)] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              پنل مدیر
            </Link>
          )}
          {user.role === "employer" && (
            <Link
              href="/new-project"
              className="h-10 px-4 rounded-[8px] bg-[var(--brand)] text-white text-xs font-bold inline-flex items-center justify-center"
            >
              ثبت پروژه جدید
            </Link>
          )}
          {user.role === "freelancer" && (
            <Link
              href="/services/new"
              className="h-10 px-4 rounded-[8px] bg-[var(--brand)] text-white text-xs font-bold inline-flex items-center justify-center"
            >
              ثبت خدمت جدید
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>

      {user.role === "employer" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
            <h2 className="font-bold text-base flex items-center gap-2 text-[var(--ink)]">
              <Briefcase className="w-4 h-4 text-[var(--brand)]" />
              پروژه‌های من ({myProjects.length.toLocaleString("fa-IR")})
            </h2>
            {myProjects.length === 0 ? (
              <div className="p-6 rounded-[12px] bg-[var(--surface-muted)] text-center space-y-3">
                <Briefcase className="w-7 h-7 text-[var(--brand)] mx-auto" />
                <p className="text-xs text-[var(--muted)]">هنوز پروژه‌ای ثبت نکرده‌اید.</p>
                <Link
                  href="/new-project"
                  className="inline-flex h-10 px-4 items-center justify-center rounded-[8px] bg-[var(--brand)] text-white text-xs font-bold"
                >
                  ثبت اولین پروژه
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myProjects.slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-[12px] border border-[var(--border)] bg-[var(--paper)] flex items-center justify-between gap-2"
                  >
                    <Link
                      href={`/projects/${p.id}`}
                      className="text-sm font-medium text-[var(--ink)] hover:text-[var(--brand)] truncate"
                    >
                      {p.title}
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/projects/${p.id}/proposals`}
                        className="text-[11px] font-bold text-[var(--brand)] hover:underline"
                      >
                        پیشنهادها
                      </Link>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--surface)] border border-[var(--border)]">
                        {getProjectStatusLabel(p.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
            <h2 className="font-bold text-base flex items-center gap-2 text-[var(--ink)]">
              <FileText className="w-4 h-4 text-[var(--accent-interactive)]" />
              پیشنهادهای دریافتی ({receivedProposals.length.toLocaleString("fa-IR")})
            </h2>
            {receivedProposals.length === 0 ? (
              <div className="p-6 rounded-[12px] bg-[var(--surface-muted)] text-center space-y-2">
                <FileText className="w-7 h-7 text-[var(--accent-interactive)] mx-auto" />
                <p className="text-xs text-[var(--muted)]">هنوز پیشنهادی دریافت نشده است.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {receivedProposals.slice(0, 6).map((prop) => (
                  <Link
                    key={prop.id}
                    href={`/projects/${prop.projectId}/proposals`}
                    className="block p-3.5 rounded-[12px] border border-[var(--border)] bg-[var(--paper)] space-y-1 hover:border-[var(--brand)]"
                  >
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="font-bold text-[var(--brand)]">
                        {prop.amount.toLocaleString("fa-IR")} تومان (بدون درصد) —{" "}
                        {prop.durationDays.toLocaleString("fa-IR")} روز
                      </span>
                      <span className="text-[var(--muted)]">{prop.status}</span>
                    </div>
                    <p className="text-xs text-[var(--muted)] line-clamp-1">{prop.message}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {user.role === "freelancer" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
            <h2 className="font-bold text-base flex items-center gap-2 text-[var(--ink)]">
              <FileText className="w-4 h-4 text-[var(--brand)]" />
              پیشنهادهای ارسالی من ({myProposals.length.toLocaleString("fa-IR")})
            </h2>
            {myProposals.length === 0 ? (
              <div className="p-6 rounded-[12px] bg-[var(--surface-muted)] text-center space-y-3">
                <FileText className="w-7 h-7 text-[var(--brand)] mx-auto" />
                <p className="text-xs text-[var(--muted)]">هنوز پیشنهادی ارسال نکرده‌اید.</p>
                <Link
                  href="/projects"
                  className="inline-flex h-10 px-4 items-center justify-center rounded-[8px] bg-[var(--brand)] text-white text-xs font-bold"
                >
                  مشاهده پروژه‌های باز
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myProposals.slice(0, 6).map((prop) => (
                  <div
                    key={prop.id}
                    className="p-3.5 rounded-[12px] border border-[var(--border)] bg-[var(--paper)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                      <Link
                        href={`/projects/${prop.projectId}`}
                        className="font-medium text-[var(--ink)] hover:text-[var(--brand)] truncate"
                      >
                        {prop.projectTitle || "پروژه"} — مبلغ:{" "}
                        {prop.amount.toLocaleString("fa-IR")} تومان — بدون درصد
                      </Link>
                      <span className="text-[var(--muted)] shrink-0">
                        {prop.durationDays.toLocaleString("fa-IR")} روز
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)] line-clamp-1">
                      {prop.message}
                    </p>
                    {/* Phase 5 — edit / withdraw my own proposal. */}
                    <ProposalOwnerActions
                      proposalId={prop.id}
                      amount={prop.amount}
                      durationDays={prop.durationDays}
                      message={prop.message}
                      status={prop.status}
                      projectStatus={prop.projectStatus || ""}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
            <h2 className="font-bold text-base flex items-center gap-2 text-[var(--ink)]">
              <Briefcase className="w-4 h-4 text-[var(--accent-interactive)]" />
              توافق‌های من ({myAgreements.length.toLocaleString("fa-IR")})
            </h2>
            {myAgreements.length === 0 ? (
              <div className="p-6 rounded-[12px] bg-[var(--surface-muted)] text-center space-y-2">
                <Briefcase className="w-7 h-7 text-[var(--accent-interactive)] mx-auto" />
                <p className="text-xs text-[var(--muted)]">توافقی ثبت نشده است.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myAgreements.map((agr) => (
                  <div
                    key={agr.id}
                    className="p-3.5 rounded-[12px] border border-[var(--border)] bg-[var(--paper)] flex items-center justify-between text-xs tabular-nums"
                  >
                    <Link
                      href={`/workspace/${agr.projectId}`}
                      className="font-bold text-[var(--brand)] hover:underline"
                    >
                      ورود به میزکار: {agr.agreedAmount.toLocaleString("fa-IR")} تومان (بدون درصد)
                    </Link>
                    <span className="text-[var(--muted)]">{agr.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
          <h2 className="font-bold text-base flex items-center gap-2 text-[var(--ink)]">
            <Mail className="w-4 h-4 text-[var(--brand)]" />
            دعوت‌ها ({myInvitations.length.toLocaleString("fa-IR")})
          </h2>
          {myInvitations.length === 0 ? (
            <div className="p-6 rounded-[12px] bg-[var(--surface-muted)] text-center space-y-2">
              <Mail className="w-6 h-6 text-[var(--muted)] mx-auto" />
              <p className="text-xs text-[var(--muted)]">دعوتی وجود ندارد.</p>
            </div>
          ) : (
            <InvitationList invitations={invitationViews} viewerRole={user.role} />
          )}
        </section>

        <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
          <h2 className="font-bold text-base flex items-center gap-2 text-[var(--ink)]">
            <Bell className="w-4 h-4 text-[var(--amber)]" />
            اعلان‌ها ({myNotifications.length.toLocaleString("fa-IR")})
          </h2>
          {myNotifications.length === 0 ? (
            <div className="p-6 rounded-[12px] bg-[var(--surface-muted)] text-center space-y-2">
              <Bell className="w-6 h-6 text-[var(--muted)] mx-auto" />
              <p className="text-xs text-[var(--muted)]">اعلان جدیدی ندارید.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {myNotifications.slice(0, 6).map((n) => (
                <div key={n.id} className="p-3.5 rounded-[12px] border border-[var(--border)] bg-[var(--paper)] space-y-1">
                  <div className="font-bold text-xs text-[var(--ink)]">{n.title}</div>
                  <div className="text-xs text-[var(--muted)]">{n.body}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
