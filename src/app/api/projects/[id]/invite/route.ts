import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { invitations, notifications, projects, users } from "@/db/schema";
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
    const db = await getDb();

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project || project.deletedAt) {
      return NextResponse.json({ error: "پروژه یافت نشد." }, { status: 404 });
    }
    if (project.employerId !== user.id) {
      return NextResponse.json(
        { error: "فقط کارفرمای پروژه می‌تواند دعوت بفرستد." },
        { status: 403 }
      );
    }
    if (project.isPrivate === 1) {
      return NextResponse.json(
        { error: "این پروژه خصوصی است و فقط برای فریلنسر دعوت‌شده تعریف شده است." },
        { status: 409 }
      );
    }
    if (project.status !== "open") {
      return NextResponse.json(
        { error: "فقط پروژه‌های باز قابل دعوت هستند." },
        { status: 409 }
      );
    }

    const body = (await request.json()) as {
      freelancerId?: string;
      message?: string;
    };
    if (!body.freelancerId) {
      return NextResponse.json({ error: "فریلنسر انتخاب نشده است." }, { status: 400 });
    }
    if (body.freelancerId === user.id) {
      return NextResponse.json(
        { error: "نمی‌توانید خودتان را دعوت کنید." },
        { status: 400 }
      );
    }

    const [freelancer] = await db
      .select()
      .from(users)
      .where(eq(users.id, body.freelancerId))
      .limit(1);

    if (!freelancer || freelancer.deletedAt) {
      return NextResponse.json({ error: "فریلنسر یافت نشد." }, { status: 404 });
    }
    if (freelancer.role !== "freelancer" || freelancer.isBlocked === 1) {
      return NextResponse.json(
        { error: "کاربر انتخاب‌شده فریلنسر فعال نیست." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.projectId, project.id),
          eq(invitations.freelancerId, freelancer.id),
          eq(invitations.status, "pending")
        )
      )
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "دعوت‌نامه‌ای در انتظار پاسخ برای این فریلنسر ثبت شده است." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const invitationId = crypto.randomUUID();
    const message =
      body.message?.trim() ||
      `دعوت به همکاری در پروژه «${project.title}» — برای مشاهده و پاسخ، به داشبورد بروید.`;

    await db.insert(invitations).values({
      id: invitationId,
      employerId: user.id,
      freelancerId: freelancer.id,
      projectId: project.id,
      message,
      status: "pending",
      createdAt: now,
    });

    await db.insert(notifications).values({
      id: crypto.randomUUID(),
      userId: freelancer.id,
      title: "دعوت به پروژه",
      body: `${user.name} شما را به پروژه «${project.title}» دعوت کرد.`,
      link: "/dashboard",
      isRead: 0,
      createdAt: now,
    });

    return NextResponse.json({ id: invitationId, status: "pending" }, { status: 201 });
  } catch (err) {
    return apiErrorResponse("POST /api/projects/[id]/invite/route.ts", err);
  }
}
