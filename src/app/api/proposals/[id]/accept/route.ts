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

  if (!project || project.deletedAt || project.employerId !== user.id) {
    return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
  }

  if (proposal.status !== "pending") {
    return NextResponse.json(
      { error: "این پیشنهاد قبلاً بررسی شده است." },
      { status: 409 }
    );
  }

  if (project.status !== "open") {
    return NextResponse.json(
      { error: "این پروژه در وضعیت باز نیست." },
      { status: 409 }
    );
  }

  const [existingAgreement] = await db
    .select({ id: agreements.id })
    .from(agreements)
    .where(eq(agreements.projectId, project.id))
    .limit(1);

  if (existingAgreement) {
    return NextResponse.json(
      { error: "برای این پروژه قبلاً توافق ثبت شده است." },
      { status: 409 }
    );
  }

  const now = new Date().toISOString();
  const agreementId = crypto.randomUUID();

  try {
    await db.batch([
      db.insert(agreements).values({
        id: agreementId,
        projectId: project.id,
        employerId: user.id,
        freelancerId: proposal.freelancerId,
        agreedAmount: proposal.amount,
        status: "active",
        createdAt: now,
      }),
      db
        .update(proposals)
        .set({ status: "accepted" })
        .where(and(eq(proposals.id, proposalId), eq(proposals.status, "pending"))),
      db
        .update(proposals)
        .set({ status: "rejected" })
        .where(
          and(
            eq(proposals.projectId, project.id),
            ne(proposals.id, proposalId),
            eq(proposals.status, "pending")
          )
        ),
      db
        .update(projects)
        .set({ status: "in_progress" })
        .where(and(eq(projects.id, project.id), eq(projects.status, "open"))),
      db.insert(notifications).values({
        id: crypto.randomUUID(),
        userId: proposal.freelancerId,
        title: "پیشنهاد شما پذیرفته شد",
        body: `توافق برای پروژه «${project.title}» ثبت شد (تسویه خارج از سامانه).`,
        link: `/projects/${project.id}`,
        isRead: 0,
        createdAt: now,
      }),
    ]);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("UNIQUE")) {
      return NextResponse.json(
        { error: "برای این پروژه قبلاً توافق ثبت شده است." },
        { status: 409 }
      );
    }
    throw err;
  }

  return NextResponse.json({
    ok: true,
    agreementId,
    projectStatus: "in_progress",
  });
}
