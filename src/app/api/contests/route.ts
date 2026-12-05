import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { getDb } from "@/db";
import { contests } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }

    const body = (await request.json()) as {
      title?: string;
      categoryId?: string;
      description?: string;
      prizeAmount?: number;
      deadline?: string;
    };

    if (!body.title?.trim() || !body.prizeAmount || body.prizeAmount <= 0) {
      return NextResponse.json(
        { error: "عنوان و مبلغ جایزه توافقی الزامی است." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const db = await getDb();
    await db.insert(contests).values({
      id,
      employerId: user.id,
      title: body.title.trim(),
      categoryId: body.categoryId || "cat-design",
      description: body.description?.trim() || "ارسال طرح پیشنهادی؛ جایزه خارج از سامانه پرداخت می‌شود.",
      prizeAmount: body.prizeAmount,
      deadline: body.deadline || new Date(Date.now() + 14 * 86400000).toISOString(),
      status: "open",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ id, status: "open" }, { status: 201 });
  } catch (err) {
    return apiErrorResponse("POST /api/contests/route.ts", err);
  }
}
