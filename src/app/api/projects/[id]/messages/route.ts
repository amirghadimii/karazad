import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { messages } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
  }
  const { id: projectId } = await params;
  const db = await getDb();
  const list = await db
    .select()
    .from(messages)
    .where(eq(messages.projectId, projectId));
  return NextResponse.json({ messages: list });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
  }
  const { id: projectId } = await params;
  const body = (await request.json()) as { body?: string; attachmentUrl?: string };
  if (!body.body?.trim()) {
    return NextResponse.json({ error: "متن پیام الزامی است." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const db = await getDb();
  await db.insert(messages).values({
    id,
    projectId,
    senderId: user.id,
    body: body.body.trim(),
    attachmentUrl: body.attachmentUrl || null,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ id, ok: true }, { status: 201 });
}
