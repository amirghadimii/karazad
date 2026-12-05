import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { agreements, invitations, notifications, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { enforceActionRateLimit } from "@/lib/rate-limit";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }

    const limited = await enforceActionRateLimit(user.id);
    if (limited) return limited;

    const { id: invitationId } = await params;
    const db = await getDb();

    const [invitation] = await db
      .select()
      .from(invitations)
      .where(eq(invitations.id, invitationId))
      .limit(1);

    if (!invitation) {
      return NextResponse.json({ error: "دعوت یافت نشد." }, { status: 404 });
    }
    if (invitation.freelancerId !== user.id) {
      return NextResponse.json(
        { error: "فقط فریلنسر دعوت‌شده می‌تواند به این دعوت پاسخ دهد." },
        { status: 403 }
      );
    }
    if (invitation.status !== "pending") {
      return NextResponse.json(
        { error: "این دعوت قبلاً پاسخ داده شده است." },
        { status: 409 }
      );
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, invitation.projectId))
      .limit(1);

    if (!project || project.deletedAt) {
      return NextResponse.json({ error: "پروژه یافت نشد." }, { status: 404 });
    }
    if (project.status !== "open") {
      return NextResponse.json(
        { error: "این پروژه دیگر باز نیست و دعوت آن قابل پذیرش نیست." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();

    // Accept this invitation; close the other pending invitations for the
    // same project, mirroring the proposal-accept flow.
    await db
      .update(invitations)
      .set({ status: "accepted" })
      .where(eq(invitations.id, invitationId));

    await db
      .update(invitations)
      .set({ status: "rejected" })
      .where(
        and(
          eq(invitations.projectId, project.id),
          eq(invitations.status, "pending"),
          ne(invitations.id, invitationId)
        )
      );

    // The project becomes a private, in-progress assignment for the invited
    // freelancer — same pattern as the service-order flow.
    await db
      .update(projects)
      .set({
        status: "in_progress",
        isPrivate: 1,
        invitedFreelancerId: user.id,
      })
      .where(eq(projects.id, project.id));

    // Agreed amount: the floor of the employer's agreed budget range, since
    // no separate amount was negotiated in the invite flow.
    const agreementId = crypto.randomUUID();
    await db.insert(agreements).values({
      id: agreementId,
      projectId: project.id,
      employerId: project.employerId,
      freelancerId: user.id,
      agreedAmount: project.budgetMin,
      status: "active",
      createdAt: now,
    });

    await db.insert(notifications).values({
      id: crypto.randomUUID(),
      userId: project.employerId,
      title: "دعوت پذیرفته شد",
      body: `${user.name} دعوت شما به پروژه «${project.title}» را پذیرفت و توافق ثبت شد (تسویه خارج از سامانه).`,
      link: `/workspace/${project.id}`,
      isRead: 0,
      createdAt: now,
    });

    return NextResponse.json({
      ok: true,
      agreementId,
      projectId: project.id,
      projectStatus: "in_progress",
    });
  } catch (err) {
    return apiErrorResponse("POST /api/invitations/[id]/accept/route.ts", err);
  }
}
