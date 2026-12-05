import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { and, eq } from "drizzle-orm";
import { disputes, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getProjectAccess } from "@/lib/project-auth";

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
    const { db, project, isParty } = await getProjectAccess(projectId, user.id);
    if (!project) {
      return NextResponse.json({ error: "پروژه یافت نشد." }, { status: 404 });
    }
    if (!isParty) {
      return NextResponse.json(
        { error: "فقط طرفین پروژه مجاز به ثبت اختلاف هستند." },
        { status: 403 }
      );
    }

    const [openDispute] = await db
      .select({ id: disputes.id })
      .from(disputes)
      .where(and(eq(disputes.projectId, projectId), eq(disputes.status, "open")))
      .limit(1);
    if (openDispute || project.status === "disputed") {
      return NextResponse.json(
        { error: "برای این پروژه یک اختلاف باز ثبت شده است." },
        { status: 409 }
      );
    }

    const body = (await request.json()) as { reason?: string; evidence?: string };
    if (!body.reason?.trim()) {
      return NextResponse.json({ error: "دلیل اختلاف الزامی است." }, { status: 400 });
    }

    const id = crypto.randomUUID();
    await db.insert(disputes).values({
      id,
      projectId,
      openedById: user.id,
      reason: body.reason.trim(),
      evidence: body.evidence?.trim() || null,
      status: "open",
      createdAt: new Date().toISOString(),
    });

    await db
      .update(projects)
      .set({ status: "disputed" })
      .where(eq(projects.id, projectId));

    return NextResponse.json(
      { id, status: "open", projectStatus: "disputed" },
      { status: 201 }
    );
  } catch (err) {
    return apiErrorResponse("POST /api/projects/[id]/disputes/route.ts", err);
  }
}
