import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { disputes, projects } from "@/db/schema";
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
  const body = (await request.json()) as { reason?: string; evidence?: string };
  if (!body.reason?.trim()) {
    return NextResponse.json({ error: "دلیل اختلاف الزامی است." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const db = await getDb();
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
}
