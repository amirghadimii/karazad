import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, proposals, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import ProposalActions from "@/components/ProposalActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پیشنهادهای پروژه | پروژه‌آزاد",
};

export default async function ProjectProposalsPage({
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

  if (!project || project.employerId !== user.id) {
    notFound();
  }

  const list = await db
    .select({
      id: proposals.id,
      amount: proposals.amount,
      durationDays: proposals.durationDays,
      message: proposals.message,
      status: proposals.status,
      freelancerName: users.name,
      freelancerId: users.id,
    })
    .from(proposals)
    .leftJoin(users, eq(proposals.freelancerId, users.id))
    .where(eq(proposals.projectId, project.id))
    .orderBy(desc(proposals.createdAt));

  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-[#0F172A]">
            پیشنهادهای پروژه: {project.title}
          </h1>
          <p className="text-xs text-[#64748B]">
            {list.length.toLocaleString("fa-IR")} پیشنهاد دریافت شده است
          </p>
        </div>
        <Link
          href="/dashboard"
          className="h-10 px-4 rounded-[10px] border border-[#E2E8F0] text-xs font-medium inline-flex items-center"
        >
          بازگشت به داشبورد
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 text-sm text-[#64748B]">
          هنوز پیشنهادی برای این پروژه ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <Link
                  href={`/freelancers/${p.freelancerId}`}
                  className="font-bold text-sm text-[#0F4C5C]"
                >
                  {p.freelancerName || "فریلنسر"}
                </Link>
                <div className="text-xs font-bold text-[#0F172A]">
                  مبلغ توافقی: {p.amount.toLocaleString("fa-IR")} تومان — تحویل{" "}
                  {p.durationDays.toLocaleString("fa-IR")} روزه
                </div>
                <p className="text-xs text-[#64748B]">{p.message}</p>
              </div>
              <ProposalActions proposalId={p.id} status={p.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
