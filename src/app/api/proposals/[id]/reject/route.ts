import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { proposals, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }

    const { id: proposalId } = await params;
    const db = await getDb();

    const [proposal] = await db
      .select()
      .from(proposals)
      .where(eq(proposals.id, proposalId))
      .limit(1);

    if (!proposal) {
      return NextResponse.json({ error: "پیشنهاد یافت نشد." }, { status: 404 });
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, proposal.projectId))
      .limit(1);

    if (!project || project.deletedAt || project.employerId !== user.id) {
      return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
    }

    if (proposal.status !== "pending") {
      return NextResponse.json(
        { error: "فقط پیشنهادهای در انتظار بررسی قابل رد کردن هستند." },
        { status: 409 }
      );
    }

    await db
      .update(proposals)
      .set({ status: "rejected" })
      .where(and(eq(proposals.id, proposalId), eq(proposals.status, "pending")));

    return NextResponse.json({ ok: true, status: "rejected" });
  } catch (err) {
    return apiErrorResponse("POST /api/proposals/[id]/reject/route.ts", err);
  }
}
