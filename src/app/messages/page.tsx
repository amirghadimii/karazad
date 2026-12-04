import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { desc, eq, inArray, or } from "drizzle-orm";
import { getDb } from "@/db";
import { agreements, messages, projects, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { MessageSquare, ArrowLeft } from "lucide-react";
import { getAvatarUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "صندوق پیام‌ها | پروژه‌آزاد",
  description: "لیست گفتگوهای پروژه‌ها و میزکارهای فعال شما در پروژه‌آزاد.",
};

export default async function MessagesInboxPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  const db = await getDb();
  const myAgreements = await db
    .select()
    .from(agreements)
    .where(
      or(eq(agreements.employerId, user.id), eq(agreements.freelancerId, user.id))
    )
    .orderBy(desc(agreements.createdAt));

  const projectIds = Array.from(new Set(myAgreements.map((a) => a.projectId)));

  if (projectIds.length === 0) {
    return (
      <div className="max-w-[900px] mx-auto px-4 md:px-6 py-10 space-y-6">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">صندوق پیام‌ها</h1>
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-8 text-center text-sm text-[#64748B] space-y-3">
          <MessageSquare className="w-8 h-8 text-[#0F4C5C] mx-auto" />
          <p>هنوز گفتگوی فعالی در پروژه‌ها ندارید.</p>
          <Link
            href="/projects"
            className="inline-flex h-10 px-5 items-center justify-center rounded-[10px] bg-[#0F4C5C] text-white text-xs font-bold"
          >
            مشاهده پروژه‌ها
          </Link>
        </div>
      </div>
    );
  }

  const [projList, msgList, userList] = await Promise.all([
    db.select().from(projects).where(inArray(projects.id, projectIds)),
    db
      .select()
      .from(messages)
      .where(inArray(messages.projectId, projectIds))
      .orderBy(desc(messages.createdAt)),
    db.select({ id: users.id, name: users.name }).from(users),
  ]);

  const projMap = new Map(projList.map((p) => [p.id, p]));
  const userMap = new Map(userList.map((u) => [u.id, u.name]));

  const threads = myAgreements.map((agr) => {
    const proj = projMap.get(agr.projectId);
    const counterpartId =
      agr.employerId === user.id ? agr.freelancerId : agr.employerId;
    const counterpartName = userMap.get(counterpartId) || "کاربر پروژه‌آزاد";
    const projMsgs = msgList.filter((m) => m.projectId === agr.projectId);
    const lastMsg = projMsgs[0] || null;
    const unreadCount = projMsgs.filter((m) => m.senderId !== user.id).length;

    return {
      agreementId: agr.id,
      projectId: agr.projectId,
      projectTitle: proj?.title || "پروژه",
      counterpartId,
      counterpartName,
      lastMessage: lastMsg?.body || "گفتگو هنوز شروع نشده است.",
      lastTime: lastMsg?.createdAt || agr.createdAt,
      unreadCount,
    };
  });

  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[#0F172A]">صندوق پیام‌ها</h1>
          <p className="text-sm text-[#64748B]">
            گفتگوهای پروژه‌های فعال شما — برای ورود به میزکار روی هر ردیف کلیک کنید.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="h-10 px-4 rounded-[8px] border border-[#E2E8F0] text-xs font-medium inline-flex items-center"
        >
          داشبورد
        </Link>
      </div>

      <div className="space-y-3">
        {threads.map((t) => (
          <Link
            key={t.agreementId}
            href={`/workspace/${t.projectId}`}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 flex items-center justify-between gap-4 hover:border-[var(--brand)] transition-colors shadow-editorial"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Image
                src={getAvatarUrl(t.counterpartId)}
                alt={t.counterpartName}
                width={44}
                height={44}
                sizes="44px"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="w-11 h-11 rounded-full object-cover border border-[var(--border)] shrink-0"
              />
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-sm text-[var(--ink)] truncate">
                    {t.projectTitle}
                  </h2>
                  <span className="text-xs text-[var(--muted)] shrink-0">
                    • {t.counterpartName}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)] line-clamp-1">{t.lastMessage}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {t.unreadCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--accent)]/15 text-[var(--brand)] tabular-nums">
                  {t.unreadCount.toLocaleString("fa-IR")} پیام
                </span>
              )}
              <ArrowLeft className="w-4 h-4 text-[var(--brand)]" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
