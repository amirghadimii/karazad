import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { disputes, projects, agreements, notifications } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

const VALID_RESOLUTIONS = [
  "continue_revision",
  "cancel_agreement",
  "complete_approved",
] as const;

type Resolution = (typeof VALID_RESOLUTIONS)[number];

const RESOLUTION_LABELS: Record<Resolution, string> = {
  continue_revision: "ادامه با اصلاح",
  cancel_agreement: "فسخ توافق",
  complete_approved: "تکمیل با تایید",
};

const PROJECT_STATUS_MAP: Record<Resolution, string> = {
  continue_revision: "revision_requested",
  cancel_agreement: "cancelled",
  complete_approved: "completed",
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const { id } = await params;
    const body = (await request.json()) as {
      resolution?: Resolution;
      adminNote?: string;
    };

    if (!body.resolution || !VALID_RESOLUTIONS.includes(body.resolution)) {
      return NextResponse.json(
        { error: "رای داوری نامعتبر است." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const [dispute] = await db
      .select()
      .from(disputes)
      .where(eq(disputes.id, id))
      .limit(1);

    if (!dispute) {
      return NextResponse.json({ error: "اختلاف یافت نشد." }, { status: 404 });
    }

    const now = new Date().toISOString();
    await db
      .update(disputes)
      .set({
        status: "resolved",
        resolution: body.resolution,
        adminNote: body.adminNote?.trim() || null,
        resolvedById: currentUser.id,
        resolvedAt: now,
      })
      .where(eq(disputes.id, id));

    const newProjectStatus = PROJECT_STATUS_MAP[body.resolution];
    await db
      .update(projects)
      .set({ status: newProjectStatus })
      .where(eq(projects.id, dispute.projectId));

    const [agreement] = await db
      .select()
      .from(agreements)
      .where(eq(agreements.projectId, dispute.projectId))
      .limit(1);

    if (agreement) {
      if (body.resolution === "cancel_agreement") {
        await db
          .update(agreements)
          .set({ status: "cancelled" })
          .where(eq(agreements.id, agreement.id));
      } else if (body.resolution === "complete_approved") {
        await db
          .update(agreements)
          .set({ status: "completed", completedAt: now })
          .where(eq(agreements.id, agreement.id));
      }

      const label = RESOLUTION_LABELS[body.resolution];
      await db.insert(notifications).values([
        {
          id: crypto.randomUUID(),
          userId: agreement.employerId,
          title: "رای داوری صادر شد",
          body: `نتیجه داوری اختلاف: ${label} (بدون جابه‌جایی پول در سامانه).`,
          link: `/projects/${dispute.projectId}`,
          isRead: 0,
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          userId: agreement.freelancerId,
          title: "رای داوری صادر شد",
          body: `نتیجه داوری اختلاف: ${label} (بدون جابه‌جایی پول در سامانه).`,
          link: `/projects/${dispute.projectId}`,
          isRead: 0,
          createdAt: now,
        },
      ]);
    }

    return NextResponse.json({
      ok: true,
      resolution: body.resolution,
      projectStatus: newProjectStatus,
    });
  } catch (err) {
    return apiErrorResponse("POST /api/admin/disputes/[id]/resolve/route.ts", err);
  }
}
