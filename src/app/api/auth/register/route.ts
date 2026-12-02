import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { createSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
    };
    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    const role = body.role === "employer" ? "employer" : "freelancer";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "نام، ایمیل و رمز عبور الزامی است." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "رمز عبور باید حداقل ۸ کاراکتر باشد." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "این ایمیل قبلاً ثبت شده است." },
        { status: 409 }
      );
    }

    const id = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);
    await db.insert(users).values({
      id,
      name,
      email,
      passwordHash,
      role,
      isBlocked: 0,
      skills: "[]",
      ratingAvg: 0,
      ratingCount: 0,
      completedProjects: 0,
      createdAt: new Date().toISOString(),
    });

    await createSessionCookie(id);
    return NextResponse.json({
      user: { id, name, email, role },
    });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "خطای سرور در ثبت‌نام." }, { status: 500 });
  }
}
