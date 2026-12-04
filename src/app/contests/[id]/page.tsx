import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { contests, contestSubmissions, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { LazyContestClient as ContestClient } from "@/components/DynamicClients";
import { Award, Calendar, Clock } from "lucide-react";
import { getCategoryCoverUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const db = await getDb();
  const [c] = await db.select({ title: contests.title, description: contests.description }).from(contests).where(eq(contests.id, id)).limit(1);
  if (!c) return { title: "مسابقه یافت نشد | پروژه‌آزاد" };
  return {
    title: `${c.title} | پروژه‌آزاد`,
    description: c.description.slice(0, 150),
  };
}

export default async function ContestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = await getDb();
  const user = await getCurrentUser();

  const [contestRow] = await db
    .select({
      id: contests.id,
      employerId: contests.employerId,
      title: contests.title,
      categoryId: contests.categoryId,
      description: contests.description,
      prizeAmount: contests.prizeAmount,
      deadline: contests.deadline,
      status: contests.status,
      winnerSubmissionId: contests.winnerSubmissionId,
      createdAt: contests.createdAt,
      organizerName: users.name,
    })
    .from(contests)
    .leftJoin(users, eq(contests.employerId, users.id))
    .where(eq(contests.id, id))
    .limit(1);

  if (!contestRow) notFound();
  const contest = contestRow;

  const submissions = await db
    .select()
    .from(contestSubmissions)
    .where(eq(contestSubmissions.contestId, contest.id))
    .orderBy(desc(contestSubmissions.createdAt));

  return (
    <div className="max-w-[1000px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <Link href="/contests" className="hover:text-[#0F4C5C]">مسابقات</Link>
        <span>/</span>
        <span className="text-[#0F172A] font-medium">{contest.title}</span>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 space-y-4">
        <div className="relative w-full h-44 rounded-[10px] border border-[#E2E8F0] overflow-hidden">
          <Image
            src={getCategoryCoverUrl(contest.categoryId)}
            alt={contest.title}
            fill
            sizes="(max-width: 900px) 100vw, 852px"
            priority
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover"
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A]">
            {contest.title}
          </h1>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#16A34A]/15 text-[#16A34A]">
            {contest.status === "open" ? "باز" : "تکمیل‌شده"}
          </span>
        </div>
        <p className="text-sm text-[#64748B]">{contest.description}</p>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center gap-2 font-bold text-[#F59E0B]">
            <Award className="w-4 h-4" />
            جایزه توافقی: {contest.prizeAmount.toLocaleString("fa-IR")} تومان (پرداخت مستقیم خارج از سامانه)
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#0F4C5C] font-medium">
            <Clock className="w-4 h-4" />
            {contest.status === "open"
              ? `${Math.max(
                  0,
                  Math.ceil((new Date(contest.deadline).getTime() - Date.now()) / 86400000)
                ).toLocaleString("fa-IR")} روز باقی‌مانده`
              : "پایان‌یافته"}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <Calendar className="w-3.5 h-3.5" />
            شروع: {new Date(contest.createdAt).toLocaleDateString("fa-IR")} — پایان:{" "}
            {new Date(contest.deadline).toLocaleDateString("fa-IR")} — برگزارکننده:{" "}
            {contest.organizerName || "کارفرما"}
          </div>
        </div>
      </div>

      <ContestClient
        contestId={contest.id}
        status={contest.status}
        winnerSubmissionId={contest.winnerSubmissionId}
        isEmployer={user?.id === contest.employerId}
        submissions={submissions}
      />
    </div>
  );
}
