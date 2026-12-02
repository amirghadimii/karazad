import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
  }

  const { id } = await params;
  const db = await getDb();
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!project || project.employerId !== user.id) {
    return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
  }

  const body = (await request.json()) as {
    status?: "open" | "closed";
    title?: string;
    description?: string;
  };

  const updates: Partial<typeof projects.$inferInsert> = {};
  if (body.status === "open" || body.status === "closed") {
    updates.status = body.status;
  }
  if (body.title && body.title.trim().length >= 10) {
    updates.title = body.title.trim();
  }
  if (body.description?.trim()) {
    updates.description = body.description.trim();
  }

  await db.update(projects).set(updates).where(eq(projects.id, id));
  return NextResponse.json({ ok: true, ...updates });
}
