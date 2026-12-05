import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { invitations, projects, proposals, notifications } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { enforceActionRateLimit } from "@/lib/rate-limit";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }
    const limited = await enforceActionRateLimit(user.id);
    if (limited) return limited;

    const { id: projectId } = await params;
    const body = (await request.json()) as {
      amount?: number;
      durationDays?: number;
      message?: string;
    };

    if (!body.amount || body.amount <= 0 || !body.durationDays || body.durationDays <= 0) {
      return NextResponse.json(
        { error: "مبلغ توافقی و مدت تحویل الزامی است." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project || project.status !== "open") {
      return NextResponse.json(
        { error: "پروژه باز نیست یا یافت نشد." },
        { status: 404 }
      );
    }

    if (project.isPrivate === 1) {
      let isInvited = project.invitedFreelancerId === user.id;
      if (!isInvited) {
        const [inv] = await db
          .select({ id: invitations.id })
          .from(invitations)
          .where(
            and(
              eq(invitations.projectId, projectId),
              eq(invitations.freelancerId, user.id),
              ne(invitations.status, "rejected")
            )
          )
          .limit(1);
        isInvited = Boolean(inv);
      }
      if (!isInvited) {
        return NextResponse.json(
          { error: "این پروژه خصوصی است و فقط فریلنسر دعوت‌شده می‌تواند پیشنهاد ثبت کند." },
          { status: 403 }
        );
      }
    }

    const [existing] = await db
      .select()
      .from(proposals)
      .where(
        and(
          eq(proposals.projectId, projectId),
          eq(proposals.freelancerId, user.id),
          eq(proposals.status, "pending")
        )
      )
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "قبلاً برای این پروژه پیشنهاد داده‌اید." },
        { status: 409 }
      );
    }

    const proposalId = crypto.randomUUID();
    const now = new Date().toISOString();
    await db.insert(proposals).values({
      id: proposalId,
      projectId,
      freelancerId: user.id,
      amount: body.amount,
      durationDays: body.durationDays,
      message: body.message?.trim() || "آماده همکاری با شما هستم.",
      status: "pending",
      createdAt: now,
    });

    await db.insert(notifications).values({
      id: crypto.randomUUID(),
      userId: project.employerId,
      title: "پیشنهاد جدید دریافت شد",
      body: `پیشنهاد جدید برای پروژه «${project.title}» ثبت شد.`,
      link: `/projects/${projectId}`,
      isRead: 0,
      createdAt: now,
    });

    return NextResponse.json({ id: proposalId, status: "pending" }, { status: 201 });
  } catch (err) {
    return apiErrorResponse("POST /api/projects/[id]/proposals/route.ts", err);
  }
}
