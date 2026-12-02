import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { reviews, users } from "@/db/schema";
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
  const body = (await request.json()) as {
    revieweeId?: string;
    rating?: number;
    comment?: string;
  };

  if (!body.revieweeId || !body.rating || body.rating < 1 || body.rating > 5) {
    return NextResponse.json(
      { error: "امتیاز باید بین ۱ تا ۵ باشد." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const id = crypto.randomUUID();
  await db.insert(reviews).values({
    id,
    projectId,
    reviewerId: user.id,
    revieweeId: body.revieweeId,
    rating: body.rating,
    comment: body.comment?.trim() || "",
    createdAt: new Date().toISOString(),
  });

  const allReviews = await db
    .select({ rating: reviews.rating })
    .from(reviews)
    .where(eq(reviews.revieweeId, body.revieweeId));

  const count = allReviews.length;
  const avg = Number(
    (allReviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
  );

  await db
    .update(users)
    .set({ ratingAvg: avg, ratingCount: count })
    .where(eq(users.id, body.revieweeId));

  return NextResponse.json({ id, ratingAvg: avg, ratingCount: count }, { status: 201 });
}
