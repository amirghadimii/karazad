import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { invitations, notifications, projects, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { queryProjectsPage } from "@/lib/projects-query";

export async function GET(request: Request) {
  try {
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
  } catch (err) {
    console.error("GET /api/projects error:", err);
    return NextResponse.json(
      { error: "خطا در جست‌وجوی پروژه‌ها." },
      { status: 500 }
    );
  }
}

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
      budgetMin?: number;
      budgetMax?: number;
      deadline?: string;
      skills?: string[];
      isPrivate?: boolean;
      invitedFreelancerId?: string;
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

    // A private project is defined for exactly one freelancer: validate the
    // invitee and create the invitation + notification with the project.
    const isPrivate = body.isPrivate === true;
    let invitedFreelancer: { id: string; name: string } | null = null;
    if (isPrivate) {
      if (!body.invitedFreelancerId) {
        return NextResponse.json(
          { error: "برای پروژه خصوصی، یک فریلنسر انتخاب کنید." },
          { status: 400 }
        );
      }
      if (body.invitedFreelancerId === user.id) {
        return NextResponse.json(
          { error: "نمی‌توانید خودتان را دعوت کنید." },
          { status: 400 }
        );
      }
      const db = await getDb();
      const [freelancer] = await db
        .select()
        .from(users)
        .where(eq(users.id, body.invitedFreelancerId))
        .limit(1);
      if (!freelancer || freelancer.deletedAt) {
        return NextResponse.json({ error: "فریلنسر یافت نشد." }, { status: 404 });
      }
      if (freelancer.role !== "freelancer" || freelancer.isBlocked === 1) {
        return NextResponse.json(
          { error: "کاربر انتخاب‌شده فریلنسر فعال نیست." },
          { status: 400 }
        );
      }
      invitedFreelancer = freelancer;
    }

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
      isPrivate: isPrivate ? 1 : 0,
      invitedFreelancerId: invitedFreelancer ? invitedFreelancer.id : null,
      createdAt: now,
    });

    if (invitedFreelancer) {
      await db.insert(invitations).values({
        id: crypto.randomUUID(),
        employerId: user.id,
        freelancerId: invitedFreelancer.id,
        projectId: id,
        message: `پروژه خصوصی «${body.title.trim()}» برای شما تعریف شد. برای مشاهده و پاسخ، به داشبورد بروید.`,
        status: "pending",
        createdAt: now,
      });
      await db.insert(notifications).values({
        id: crypto.randomUUID(),
        userId: invitedFreelancer.id,
        title: "دعوت به پروژه خصوصی",
        body: `${user.name} یک پروژه خصوصی «${body.title.trim()}» برای شما تعریف کرد.`,
        link: "/dashboard",
        isRead: 0,
        createdAt: now,
      });
    }

    return NextResponse.json({ id, status: "open", isPrivate }, { status: 201 });
  } catch (err) {
    return apiErrorResponse("POST /api/projects", err);
  }
}
