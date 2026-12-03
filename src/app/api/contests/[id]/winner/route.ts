import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { contests } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

  if (!contest || contest.employerId !== user.id) {
    return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
  }

  if (contest.status === "completed" || contest.winnerSubmissionId) {
    return NextResponse.json(
      { error: "برنده این مسابقه قبلاً انتخاب شده است." },
      { status: 409 }
    );
  }

  const body = (await request.json()) as { submissionId?: string };
  if (!body.submissionId) {
    return NextResponse.json({ error: "شناسه اثر الزامی است." }, { status: 400 });
  }

  await db
    .update(contests)
    .set({
      status: "completed",
      winnerSubmissionId: body.submissionId,
    })
    .where(eq(contests.id, contestId));

  return NextResponse.json({
    ok: true,
    status: "completed",
    winnerSubmissionId: body.submissionId,
  });
}
