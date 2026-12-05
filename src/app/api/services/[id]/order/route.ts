import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { services, projects, agreements } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }

    const { id: serviceId } = await params;
    const db = await getDb();
    const [service] = await db
      .select()
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1);

    if (!service) {
      return NextResponse.json({ error: "خدمت یافت نشد." }, { status: 404 });
    }

    const projectId = crypto.randomUUID();
    const now = new Date().toISOString();
    const deadline = new Date(
      Date.now() + service.deliveryDays * 86400000
    ).toISOString();

    await db.insert(projects).values({
      id: projectId,
      employerId: user.id,
      title: `سفارش خدمت آماده: ${service.title}`,
      slug: `service-order-${projectId.slice(0, 8)}`,
      categoryId: service.categoryId,
      description: service.description,
      budgetMin: service.price,
      budgetMax: service.price,
      budgetType: "fixed",
      deadline,
      skills: "[]",
      status: "in_progress",
      revisionCount: 0,
      isPrivate: 1,
      createdAt: now,
    });

    await db.insert(agreements).values({
      id: crypto.randomUUID(),
      projectId,
      employerId: user.id,
      freelancerId: service.freelancerId,
      agreedAmount: service.price,
      status: "active",
      createdAt: now,
    });

    return NextResponse.json({ projectId, status: "in_progress" }, { status: 201 });
  } catch (err) {
    return apiErrorResponse("POST /api/services/[id]/order/route.ts", err);
  }
}
