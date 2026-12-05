import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { and, eq } from "drizzle-orm";
import { projects, reviews, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getProjectAccess } from "@/lib/project-auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }

    const { id: projectId } = await params;
    const { db, project, agreement, isParty } = await getProjectAccess(
      projectId,
      user.id
    );
    if (!project) {
      return NextResponse.json({ error: "پروژه یافت نشد." }, { status: 404 });
    }
    if (!isParty || !agreement) {
      return NextResponse.json(
        { error: "فقط طرفین قرارداد پروژه مجاز به ثبت امتیاز هستند." },
        { status: 403 }
      );
    }
    if (project.status !== "completed") {
      return NextResponse.json(
        { error: "ثبت امتیاز فقط برای پروژه‌های تکمیل‌شده مجاز است." },
        { status: 403 }
      );
    }

    const [existing] = await db
      .select({ id: reviews.id })
      .from(reviews)
      .where(and(eq(reviews.projectId, projectId), eq(reviews.reviewerId, user.id)))
      .limit(1);
    if (existing) {
      return NextResponse.json(
        { error: "شما قبلاً برای این پروژه امتیاز ثبت کرده‌اید." },
        { status: 409 }
      );
    }

    const body = (await request.json()) as {
      revieweeId?: string;
      rating?: number;
      comment?: string;
    };

    const expectedRevieweeId =
      user.id === project.employerId ? agreement.freelancerId : project.employerId;
    const revieweeId = body.revieweeId || expectedRevieweeId;
    if (revieweeId !== expectedRevieweeId) {
      return NextResponse.json(
        { error: "طرف مقابل امتیاز نامعتبر است." },
        { status: 403 }
      );
    }

    if (!body.rating || body.rating < 1 || body.rating > 5) {
      return NextResponse.json(
        { error: "امتیاز باید بین ۱ تا ۵ باشد." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    await db.insert(reviews).values({
      id,
      projectId,
      reviewerId: user.id,
      revieweeId,
      rating: body.rating,
      comment: body.comment?.trim() || "",
      createdAt: new Date().toISOString(),
    });

    const completedReviews = await db
      .select({ rating: reviews.rating })
      .from(reviews)
      .innerJoin(projects, eq(reviews.projectId, projects.id))
      .where(and(eq(reviews.revieweeId, revieweeId), eq(projects.status, "completed")));

    const count = completedReviews.length;
    const avg =
      count > 0
        ? Number(
            (
              completedReviews.reduce((sum, r) => sum + r.rating, 0) / count
            ).toFixed(1)
          )
        : 0;

    await db
      .update(users)
      .set({ ratingAvg: avg, ratingCount: count })
      .where(eq(users.id, revieweeId));

    return NextResponse.json({ id, ratingAvg: avg, ratingCount: count }, { status: 201 });
  } catch (err) {
    return apiErrorResponse("POST /api/projects/[id]/reviews/route.ts", err);
  }
}
