import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { queryProjectsPage } from "@/lib/projects-query";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sp = url.searchParams;
  const result = await queryProjectsPage({
    q: sp.get("q") || undefined,
    category: sp.get("category") || undefined,
    status: sp.get("status") || undefined,
    minBudget: sp.get("minBudget") ? Number(sp.get("minBudget")) : undefined,
    maxBudget: sp.get("maxBudget") ? Number(sp.get("maxBudget")) : undefined,
    sort: sp.get("sort") || undefined,
    page: sp.get("page") ? Number(sp.get("page")) : 1,
    limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
  });
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=60",
    },
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
  }

  const body = (await request.json()) as {
    title?: string;
    categoryId?: string;
    description?: string;
    budgetMin?: number;
    budgetMax?: number;
    deadline?: string;
    skills?: string[];
  };

  if (!body.title || body.title.trim().length < 10) {
    return NextResponse.json(
      { error: "عنوان پروژه باید حداقل ۱۰ کاراکتر باشد." },
      { status: 400 }
    );
  }
  if (!body.budgetMin || body.budgetMin <= 0 || !body.budgetMax || body.budgetMax < body.budgetMin) {
    return NextResponse.json(
      { error: "محدوده بودجه توافقی نامعتبر است." },
      { status: 400 }
    );
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const deadline = body.deadline || new Date(Date.now() + 14 * 86400000).toISOString();

  const db = await getDb();
  await db.insert(projects).values({
    id,
    employerId: user.id,
    title: body.title.trim(),
    slug: `project-${id.slice(0, 8)}`,
    categoryId: body.categoryId || "cat-dev",
    description: body.description?.trim() || "توضیحات پروژه",
    budgetMin: body.budgetMin,
    budgetMax: body.budgetMax,
    budgetType: "fixed",
    deadline,
    skills: JSON.stringify(body.skills || []),
    status: "open",
    revisionCount: 0,
    isPrivate: 0,
    createdAt: now,
  });

  return NextResponse.json({ id, status: "open" }, { status: 201 });
}
