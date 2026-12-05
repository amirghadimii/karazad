import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

const TERMINAL_STATUSES = new Set(["completed", "closed", "cancelled"]);
const ALLOWED_PATCH_TRANSITIONS: Record<string, Set<string>> = {
  open: new Set(["open", "closed"]),
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
  }

  const { id } = await params;
  const db = await getDb();
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!project) {
    return NextResponse.json({ error: "پروژه یافت نشد." }, { status: 404 });
  }
  if (project.employerId !== user.id) {
    return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
  }
  if (project.status === "disputed") {
    return NextResponse.json(
      { error: "به‌دلیل اختلاف، ویرایش پروژه قفل است." },
      { status: 403 }
    );
  }
  if (TERMINAL_STATUSES.has(project.status)) {
    return NextResponse.json(
      { error: "پروژه در وضعیت پایانی است و قابل ویرایش نیست." },
      { status: 409 }
    );
  }

  let body: {
    status?: string;
    title?: string;
    description?: string;
  };
  try {
    body = (await request.json()) as {
      status?: string;
      title?: string;
      description?: string;
    };
  } catch {
    return NextResponse.json({ error: "بدنه درخواست نامعتبر است." }, { status: 400 });
  }

  const updates: Partial<typeof projects.$inferInsert> = {};

  if (body.status !== undefined) {
    if (body.status !== "open" && body.status !== "closed") {
      return NextResponse.json({ error: "وضعیت نامعتبر است." }, { status: 400 });
    }
    const allowedTargets = ALLOWED_PATCH_TRANSITIONS[project.status];
    if (!allowedTargets || !allowedTargets.has(body.status)) {
      return NextResponse.json(
        { error: "تغییر وضعیت از این مرحله از طریق ویرایش مجاز نیست." },
        { status: 409 }
      );
    }
    updates.status = body.status;
  }

  if (body.title !== undefined) {
    if (typeof body.title !== "string") {
      return NextResponse.json({ error: "عنوان نامعتبر است." }, { status: 400 });
    }
    const trimmedTitle = body.title.trim();
    if (trimmedTitle !== project.title) {
      if (project.status !== "open") {
        return NextResponse.json(
          { error: "در وضعیت فعلی پروژه، تغییر عنوان مجاز نیست." },
          { status: 409 }
        );
      }
      if (trimmedTitle.length < 10) {
        return NextResponse.json(
          { error: "عنوان پروژه باید حداقل ۱۰ کاراکتر باشد." },
          { status: 400 }
        );
      }
      updates.title = trimmedTitle;
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string" || !body.description.trim()) {
      return NextResponse.json(
        { error: "توضیحات پروژه نمی‌تواند خالی باشد." },
        { status: 400 }
      );
    }
    updates.description = body.description.trim();
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "حداقل یک فیلد معتبر برای ویرایش ارسال کنید." },
      { status: 400 }
    );
  }

  await db.update(projects).set(updates).where(eq(projects.id, id));
  return NextResponse.json({ ok: true, ...updates });
}
