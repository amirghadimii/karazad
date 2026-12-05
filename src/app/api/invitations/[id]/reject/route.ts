import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { invitations, notifications, projects } from "@/db/schema";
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

    await db
      .update(invitations)
      .set({ status: "rejected" })
      .where(eq(invitations.id, invitationId));

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, invitation.projectId))
      .limit(1);

    if (project) {
      const now = new Date().toISOString();
      await db.insert(notifications).values({
        id: crypto.randomUUID(),
        userId: project.employerId,
        title: "دعوت رد شد",
        body: `${user.name} دعوت شما به پروژه «${project.title}» را رد کرد.`,
        link: `/projects/${project.id}`,
        isRead: 0,
        createdAt: now,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse("POST /api/invitations/[id]/reject/route.ts", err);
  }
}
