import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, services } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { enforceActionRateLimit } from "@/lib/rate-limit";

// Phase 5 — freelancers create a fixed-price service (title, category,
// description, price, delivery time). Only users with the freelancer role
// can create; price must be > 0.
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }
    if (user.role !== "freelancer") {
      return NextResponse.json(
        { error: "فقط فریلنسرها می‌توانند خدمت ثبت کنند." },
        { status: 403 }
      );
    }
    const limited = await enforceActionRateLimit(user.id);
    if (limited) return limited;

    const body = (await request.json()) as {
      title?: string;
      categoryId?: string;
      description?: string;
      price?: number;
      deliveryDays?: number;
    };

    if (!body.title || body.title.trim().length < 5) {
      return NextResponse.json(
        { error: "عنوان خدمت باید حداقل ۵ کاراکتر باشد." },
        { status: 400 }
      );
    }
    if (!body.description || !body.description.trim()) {
      return NextResponse.json(
        { error: "توضیحات خدمت الزامی است." },
        { status: 400 }
      );
    }
    if (!body.price || !Number.isFinite(body.price) || body.price <= 0) {
      return NextResponse.json(
        { error: "قیمت خدمت باید بزرگ‌تر از صفر باشد." },
        { status: 400 }
      );
    }
    if (
      !body.deliveryDays ||
      !Number.isFinite(body.deliveryDays) ||
      body.deliveryDays < 1
    ) {
      return NextResponse.json(
        { error: "زمان تحویل باید حداقل ۱ روز باشد." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const categoryId = body.categoryId || "cat-dev";
    const [category] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);
    if (!category) {
      return NextResponse.json({ error: "دسته‌بندی یافت نشد." }, { status: 400 });
    }

    const id = crypto.randomUUID();
    await db.insert(services).values({
      id,
      freelancerId: user.id,
      title: body.title.trim(),
      categoryId: category.id,
      description: body.description.trim(),
      price: Math.floor(body.price),
      deliveryDays: Math.floor(body.deliveryDays),
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ id }, { status: 201 });
  } catch (err) {
    return apiErrorResponse("POST /api/services/route.ts", err);
  }
}
