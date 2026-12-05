import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { deliveries, projects, agreements } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }

    const { id: projectId } = await params;
    const body = (await request.json()) as {
      deliveryId?: string;
      action?: "approve" | "request_revision";
    };

    if (!body.action || !["approve", "request_revision"].includes(body.action)) {
      return NextResponse.json({ error: "عملیات نامعتبر است." }, { status: 400 });
    }

    const deliveryId = typeof body.deliveryId === "string" ? body.deliveryId.trim() : "";
    if (!deliveryId) {
      return NextResponse.json({ error: "شناسه تحویل الزامی است." }, { status: 400 });
    }

    const db = await getDb();
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return NextResponse.json({ error: "پروژه یافت نشد." }, { status: 404 });
    }
    if (project.employerId !== user.id) {
      return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
    }
    if (project.status === "disputed") {
      return NextResponse.json(
        { error: "به‌دلیل اختلاف، بررسی تحویل قفل است." },
        { status: 403 }
      );
    }

    const [delivery] = await db
      .select()
      .from(deliveries)
      .where(and(eq(deliveries.id, deliveryId), eq(deliveries.projectId, projectId)))
      .limit(1);

    if (!delivery) {
      return NextResponse.json({ error: "تحویل یافت نشد." }, { status: 404 });
    }

    if (
      (delivery.status !== "submitted" && delivery.status !== "pending_review") ||
      project.status !== "pending_review"
    ) {
      return NextResponse.json(
        { error: "این تحویل قبلاً بررسی شده یا در انتظار بررسی نیست." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    if (body.action === "request_revision") {
      if (project.revisionCount >= 3) {
        return NextResponse.json(
          { error: "حداکثر ۳ دور اصلاح مجاز است؛ لطفاً اختلاف ثبت کنید." },
          { status: 400 }
        );
      }

      await db.batch([
        db
          .update(deliveries)
          .set({ status: "revision_requested" })
          .where(and(eq(deliveries.id, deliveryId), eq(deliveries.projectId, projectId))),
        db
          .update(projects)
          .set({
            status: "revision_requested",
            revisionCount: project.revisionCount + 1,
          })
          .where(eq(projects.id, projectId)),
      ]);

      return NextResponse.json({
        ok: true,
        projectStatus: "revision_requested",
        revisionCount: project.revisionCount + 1,
      });
    }

    // approve -> completed (NO money movement)
    await db.batch([
      db
        .update(deliveries)
        .set({ status: "approved" })
        .where(and(eq(deliveries.id, deliveryId), eq(deliveries.projectId, projectId))),
      db
        .update(projects)
        .set({ status: "completed" })
        .where(eq(projects.id, projectId)),
      db
        .update(agreements)
        .set({ status: "completed", completedAt: now })
        .where(eq(agreements.projectId, projectId)),
    ]);

    return NextResponse.json({ ok: true, projectStatus: "completed" });
  } catch (err) {
    return apiErrorResponse("POST /api/projects/[id]/deliveries/review/route.ts", err);
  }
}
