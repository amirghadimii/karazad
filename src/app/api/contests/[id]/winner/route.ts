import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { contests, contestSubmissions } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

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

    if (!contest) {
      return NextResponse.json({ error: "مسابقه یافت نشد." }, { status: 404 });
    }
    if (contest.employerId !== user.id) {
      return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
    }

    if (contest.status === "completed" || contest.winnerSubmissionId) {
      return NextResponse.json(
        { error: "برنده این مسابقه قبلاً انتخاب شده است." },
        { status: 409 }
      );
    }

    const body = (await request.json()) as { submissionId?: string };
    const submissionId =
      typeof body.submissionId === "string" ? body.submissionId.trim() : "";
    if (!submissionId) {
      return NextResponse.json({ error: "شناسه اثر الزامی است." }, { status: 400 });
    }

    const [submission] = await db
      .select({ id: contestSubmissions.id })
      .from(contestSubmissions)
      .where(
        and(
          eq(contestSubmissions.id, submissionId),
          eq(contestSubmissions.contestId, contestId)
        )
      )
      .limit(1);

    if (!submission) {
      return NextResponse.json(
        { error: "اثر انتخاب‌شده در این مسابقه یافت نشد." },
        { status: 404 }
      );
    }

    await db
      .update(contests)
      .set({
        status: "completed",
        winnerSubmissionId: submission.id,
      })
      .where(eq(contests.id, contestId));

    return NextResponse.json({
      ok: true,
      status: "completed",
      winnerSubmissionId: submission.id,
    });
  } catch (err) {
    return apiErrorResponse("POST /api/contests/[id]/winner/route.ts", err);
  }
}
