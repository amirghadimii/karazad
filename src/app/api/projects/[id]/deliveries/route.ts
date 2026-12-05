import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { deliveries, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getProjectAccess } from "@/lib/project-auth";
import { enforceActionRateLimit } from "@/lib/rate-limit";
import { isSafeAttachmentUrl } from "@/lib/upload";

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
    const { db, project, agreement, isParty } = await getProjectAccess(
      projectId,
      user.id
    );
    if (!project) {
      return NextResponse.json({ error: "پروژه یافت نشد." }, { status: 404 });
    }
    if (!isParty || !agreement || agreement.freelancerId !== user.id) {
      return NextResponse.json(
        { error: "فقط فریلنسر طرف قرارداد مجاز به ثبت تحویل است." },
        { status: 403 }
      );
    }
    if (project.status === "disputed") {
      return NextResponse.json(
        { error: "به‌دلیل اختلاف، ارسال پیام/تحویل قفل است." },
        { status: 403 }
      );
    }
    if (
      agreement.status !== "active" ||
      (project.status !== "in_progress" && project.status !== "revision_requested")
    ) {
      return NextResponse.json(
        { error: "در وضعیت فعلی پروژه، ثبت تحویل مجاز نیست." },
        { status: 409 }
      );
    }

    const body = (await request.json()) as { fileUrl?: string; note?: string };
    if (!body.note?.trim()) {
      return NextResponse.json({ error: "توضیح تحویل الزامی است." }, { status: 400 });
    }
    if (body.fileUrl && !isSafeAttachmentUrl(body.fileUrl)) {
      return NextResponse.json({ error: "آدرس فایل تحویل نامعتبر است." }, { status: 400 });
    }

    const id = crypto.randomUUID();
    await db.insert(deliveries).values({
      id,
      projectId,
      freelancerId: user.id,
      fileUrl: body.fileUrl || null,
      note: body.note.trim(),
      status: "submitted",
      createdAt: new Date().toISOString(),
    });

    await db
      .update(projects)
      .set({ status: "pending_review" })
      .where(eq(projects.id, projectId));

    return NextResponse.json(
      { id, status: "submitted", projectStatus: "pending_review" },
      { status: 201 }
    );
  } catch (err) {
    return apiErrorResponse("POST /api/projects/[id]/deliveries/route.ts", err);
  }
}
