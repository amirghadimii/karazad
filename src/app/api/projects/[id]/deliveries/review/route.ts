import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { deliveries, projects, agreements } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

  const db = await getDb();
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (!project || project.employerId !== user.id) {
    return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
  }

  const now = new Date().toISOString();
  if (body.action === "request_revision") {
    if (project.revisionCount >= 3) {
      return NextResponse.json(
        { error: "حداکثر ۳ دور اصلاح مجاز است؛ لطفاً اختلاف ثبت کنید." },
        { status: 400 }
      );
    }
    if (body.deliveryId) {
      await db
        .update(deliveries)
        .set({ status: "revision_requested" })
        .where(eq(deliveries.id, body.deliveryId));
    }
    await db
      .update(projects)
      .set({
        status: "revision_requested",
        revisionCount: project.revisionCount + 1,
      })
      .where(eq(projects.id, projectId));

    return NextResponse.json({
      ok: true,
      projectStatus: "revision_requested",
      revisionCount: project.revisionCount + 1,
    });
  }

  // approve -> completed (NO money movement)
  if (body.deliveryId) {
    await db
      .update(deliveries)
      .set({ status: "approved" })
      .where(eq(deliveries.id, body.deliveryId));
  }
  await db
    .update(projects)
    .set({ status: "completed" })
    .where(eq(projects.id, projectId));
  await db
    .update(agreements)
    .set({ status: "completed", completedAt: now })
    .where(eq(agreements.projectId, projectId));

  return NextResponse.json({ ok: true, projectStatus: "completed" });
}
