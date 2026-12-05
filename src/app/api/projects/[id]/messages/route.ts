import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { messages } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getProjectAccess } from "@/lib/project-auth";
import { enforceActionRateLimit } from "@/lib/rate-limit";
import { isSafeAttachmentUrl } from "@/lib/upload";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }
    const { id: projectId } = await params;
    const { db, project, isParty } = await getProjectAccess(projectId, user.id);
    if (!project) {
      return NextResponse.json({ error: "پروژه یافت نشد." }, { status: 404 });
    }
    if (!isParty && user.role !== "admin") {
      return NextResponse.json(
        { error: "فقط طرفین پروژه به پیام‌ها دسترسی دارند." },
        { status: 403 }
      );
    }
    const list = await db
      .select()
      .from(messages)
      .where(eq(messages.projectId, projectId));
    return NextResponse.json({ messages: list });
  } catch (err) {
    return apiErrorResponse("GET /api/projects/[id]/messages/route.ts", err);
  }
}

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
    const { db, project, isParty } = await getProjectAccess(projectId, user.id);
    if (!project) {
      return NextResponse.json({ error: "پروژه یافت نشد." }, { status: 404 });
    }
    if (!isParty) {
      return NextResponse.json(
        { error: "فقط طرفین پروژه مجاز به ارسال پیام هستند." },
        { status: 403 }
      );
    }
    if (project.status === "disputed") {
      return NextResponse.json(
        { error: "به‌دلیل اختلاف، ارسال پیام/تحویل قفل است." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as { body?: string; attachmentUrl?: string };
    if (!body.body?.trim()) {
      return NextResponse.json({ error: "متن پیام الزامی است." }, { status: 400 });
    }
    if (body.attachmentUrl && !isSafeAttachmentUrl(body.attachmentUrl)) {
      return NextResponse.json({ error: "آدرس فایل پیوست نامعتبر است." }, { status: 400 });
    }

    const id = crypto.randomUUID();
    await db.insert(messages).values({
      id,
      projectId,
      senderId: user.id,
      body: body.body.trim(),
      attachmentUrl: body.attachmentUrl || null,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ id, ok: true }, { status: 201 });
  } catch (err) {
    return apiErrorResponse("POST /api/projects/[id]/messages/route.ts", err);
  }
}
