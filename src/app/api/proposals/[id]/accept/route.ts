import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { proposals, projects, agreements, notifications } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
  }

  const { id: proposalId } = await params;
  const db = await getDb();

  const [proposal] = await db
    .select()
    .from(proposals)
    .where(eq(proposals.id, proposalId))
    .limit(1);

  if (!proposal) {
    return NextResponse.json({ error: "پیشنهاد یافت نشد." }, { status: 404 });
  }

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, proposal.projectId))
    .limit(1);

  if (!project || project.employerId !== user.id) {
    return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
  }

  const now = new Date().toISOString();
  await db
    .update(proposals)
    .set({ status: "accepted" })
    .where(eq(proposals.id, proposalId));

  await db
    .update(proposals)
    .set({ status: "rejected" })
    .where(
      and(
        eq(proposals.projectId, project.id),
        ne(proposals.id, proposalId)
      )
    );

  await db
    .update(projects)
    .set({ status: "in_progress" })
    .where(eq(projects.id, project.id));

  const agreementId = crypto.randomUUID();
  await db.insert(agreements).values({
    id: agreementId,
    projectId: project.id,
    employerId: user.id,
    freelancerId: proposal.freelancerId,
    agreedAmount: proposal.amount,
    status: "active",
    createdAt: now,
  });

  await db.insert(notifications).values({
    id: crypto.randomUUID(),
    userId: proposal.freelancerId,
    title: "پیشنهاد شما پذیرفته شد",
    body: `توافق برای پروژه «${project.title}» ثبت شد (تسویه خارج از سامانه).`,
    link: `/projects/${project.id}`,
    isRead: 0,
    createdAt: now,
  });

  return NextResponse.json({
    ok: true,
    agreementId,
    projectStatus: "in_progress",
  });
}
