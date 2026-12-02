import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { deliveries, projects } from "@/db/schema";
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
  const body = (await request.json()) as { fileUrl?: string; note?: string };
  if (!body.note?.trim()) {
    return NextResponse.json({ error: "توضیح تحویل الزامی است." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const db = await getDb();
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
