import { NextResponse } from "next/server";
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
  if (!isParty || !agreement) {
    return NextResponse.json(
      { error: "فقط طرفین قرارداد پروژه مجاز به ثبت تحویل هستند." },
      { status: 403 }
    );
  }
  if (project.status === "disputed") {
    return NextResponse.json(
      { error: "به‌دلیل اختلاف، ارسال پیام/تحویل قفل است." },
      { status: 403 }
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
}
