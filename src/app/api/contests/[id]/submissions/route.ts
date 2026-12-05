import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { contests, contestSubmissions } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isSafeAttachmentUrl } from "@/lib/upload";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }

    const { id: contestId } = await params;
    const db = await getDb();
    const [contest] = await db
      .select()
      .from(contests)
      .where(eq(contests.id, contestId))
      .limit(1);

    if (!contest || contest.status !== "open") {
      return NextResponse.json(
        { error: "مسابقه باز نیست یا یافت نشد." },
        { status: 404 }
      );
    }

    const [existing] = await db
      .select({ id: contestSubmissions.id })
      .from(contestSubmissions)
      .where(
        and(
          eq(contestSubmissions.contestId, contestId),
          eq(contestSubmissions.freelancerId, user.id)
        )
      )
      .limit(1);
    if (existing) {
      return NextResponse.json(
        { error: "شما قبلاً در این مسابقه اثر ارسال کرده‌اید." },
        { status: 409 }
      );
    }

    const body = (await request.json()) as {
      title?: string;
      description?: string;
      fileUrl?: string;
    };

    if (!body.title?.trim()) {
      return NextResponse.json({ error: "عنوان اثر الزامی است." }, { status: 400 });
    }
    if (body.fileUrl && !isSafeAttachmentUrl(body.fileUrl)) {
      return NextResponse.json({ error: "آدرس فایل اثر نامعتبر است." }, { status: 400 });
    }

    const id = crypto.randomUUID();
    await db.insert(contestSubmissions).values({
      id,
      contestId,
      freelancerId: user.id,
      title: body.title.trim(),
      description: body.description?.trim() || "",
      fileUrl: body.fileUrl?.trim() || null,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ id, ok: true }, { status: 201 });
  } catch (err) {
    return apiErrorResponse("POST /api/contests/[id]/submissions/route.ts", err);
  }
}
