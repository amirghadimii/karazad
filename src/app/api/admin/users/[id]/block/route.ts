import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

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
    if (id === currentUser.id) {
      return NextResponse.json(
        { error: "مدیر نمی‌تواند حساب خودش را مسدود کند." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as { isBlocked?: boolean };
    const isBlocked = body.isBlocked ? 1 : 0;

    const db = await getDb();
    await db.update(users).set({ isBlocked }).where(eq(users.id, id));

    return NextResponse.json({ ok: true, isBlocked });
  } catch (err) {
    return apiErrorResponse("POST /api/admin/users/[id]/block/route.ts", err);
  }
}
