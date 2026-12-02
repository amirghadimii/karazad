import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, proposals, invitations, notifications, agreements } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getProjectStatusLabel } from "@/lib/status";
import LogoutButton from "@/components/LogoutButton";
import { Bell, Briefcase, Mail, FileText, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "داشبورد کاربری | کارآزاد",
  description: "مدیریت پروژه‌ها، پیشنهادها، دعوت‌ها و اعلان‌ها در کارآزاد.",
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
            .select()
            .from(proposals)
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

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-8">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <div className="space-y-1">
          <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A]">
            سلام، {user.name}
          </h1>
          <p className="text-xs text-[#64748B]">
            نقش:{" "}
            {user.role === "admin"
              ? "مدیر سامانه"
              : user.role === "employer"
              ? "کارفرما"
              : "فریلنسر"}{" "}
            — {user.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="h-10 px-4 rounded-[10px] bg-[#0F4C5C] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              پنل مدیر
            </Link>
          )}
          {user.role === "employer" && (
            <Link
              href="/new-project"
              className="h-10 px-4 rounded-[10px] bg-[#0F4C5C] text-white text-xs font-bold inline-flex items-center justify-center"
            >
              ثبت پروژه جدید
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>

      {user.role === "employer" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-4">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#0F4C5C]" />
              پروژه‌های من ({myProjects.length.toLocaleString("fa-IR")})
            </h2>
            {myProjects.length === 0 ? (
              <p className="text-xs text-[#64748B]">هنوز پروژه‌ای ثبت نکرده‌اید.</p>
            ) : (
              <div className="space-y-3">
                {myProjects.slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-[10px] border border-[#E2E8F0] flex items-center justify-between gap-2"
                  >
                    <Link
                      href={`/projects/${p.id}`}
                      className="text-sm font-medium text-[#0F172A] hover:text-[#0F4C5C] truncate"
                    >
                      {p.title}
                    </Link>
                    <span className="shrink-0 px-2 py-0.5 rounded-full text-xs font-bold bg-[#F8FAFC] border border-[#E2E8F0]">
                      {getProjectStatusLabel(p.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-4">
            <h2 className="font-bold text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#14B8A6]" />
              پیشنهادهای دریافتی ({receivedProposals.length.toLocaleString("fa-IR")})
            </h2>
            {receivedProposals.length === 0 ? (
              <p className="text-xs text-[#64748B]">هنوز پیشنهادی دریافت نشده است.</p>
            ) : (
              <div className="space-y-3">
                {receivedProposals.slice(0, 6).map((prop) => (
                  <div
                    key={prop.id}
                    className="p-3 rounded-[10px] border border-[#E2E8F0] space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0F4C5C]">
                        {prop.amount.toLocaleString("fa-IR")} تومان —{" "}
                        {prop.durationDays.toLocaleString("fa-IR")} روز
                      </span>
                      <span className="text-[#64748B]">{prop.status}</span>
                    </div>
                    <p className="text-xs text-[#64748B] line-clamp-1">{prop.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {user.role === "freelancer" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-4">
            <h2 className="font-bold text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0F4C5C]" />
              پیشنهادهای ارسالی من ({myProposals.length.toLocaleString("fa-IR")})
            </h2>
            {myProposals.length === 0 ? (
              <p className="text-xs text-[#64748B]">هنوز پیشنهادی ارسال نکرده‌اید.</p>
            ) : (
              <div className="space-y-3">
                {myProposals.slice(0, 6).map((prop) => (
                  <div
                    key={prop.id}
                    className="p-3 rounded-[10px] border border-[#E2E8F0] flex items-center justify-between text-xs"
                  >
                    <Link
                      href={`/projects/${prop.projectId}`}
                      className="font-medium text-[#0F172A] hover:text-[#0F4C5C]"
                    >
                      مبلغ: {prop.amount.toLocaleString("fa-IR")} تومان
                    </Link>
                    <span className="text-[#64748B]">{prop.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-4">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#14B8A6]" />
              توافق‌های من ({myAgreements.length.toLocaleString("fa-IR")})
            </h2>
            {myAgreements.length === 0 ? (
              <p className="text-xs text-[#64748B]">توافقی ثبت نشده است.</p>
            ) : (
              <div className="space-y-3">
                {myAgreements.map((agr) => (
                  <div
                    key={agr.id}
                    className="p-3 rounded-[10px] border border-[#E2E8F0] flex items-center justify-between text-xs"
                  >
                    <Link
                      href={`/projects/${agr.projectId}`}
                      className="font-medium text-[#0F4C5C]"
                    >
                      توافق: {agr.agreedAmount.toLocaleString("fa-IR")} تومان
                    </Link>
                    <span className="text-[#64748B]">{agr.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#0F4C5C]" />
            دعوت‌ها ({myInvitations.length.toLocaleString("fa-IR")})
          </h2>
          {myInvitations.length === 0 ? (
            <p className="text-xs text-[#64748B]">دعوتی وجود ندارد.</p>
          ) : (
            <div className="space-y-2">
              {myInvitations.map((inv) => (
                <div key={inv.id} className="p-3 rounded-[10px] border border-[#E2E8F0] text-xs">
                  {inv.message}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#F59E0B]" />
            اعلان‌ها ({myNotifications.length.toLocaleString("fa-IR")})
          </h2>
          {myNotifications.length === 0 ? (
            <p className="text-xs text-[#64748B]">اعلان جدیدی ندارید.</p>
          ) : (
            <div className="space-y-2">
              {myNotifications.slice(0, 6).map((n) => (
                <div key={n.id} className="p-3 rounded-[10px] border border-[#E2E8F0] space-y-1">
                  <div className="font-bold text-xs text-[#0F172A]">{n.title}</div>
                  <div className="text-xs text-[#64748B]">{n.body}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
