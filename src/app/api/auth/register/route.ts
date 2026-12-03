import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { createSessionCookie } from "@/lib/auth";
import {
  AUTH_LIMIT,
  AUTH_WINDOW_MS,
  checkRateLimit,
  consumeRateLimit,
  getClientIp,
} from "@/lib/rate-limit";
import { normalizeDigits } from "@/lib/upload";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `auth:${ip}`;
    const gate = await checkRateLimit(rateKey, AUTH_LIMIT);
    if (!gate.allowed) {
      return NextResponse.json(
        {
          error:
            "تعداد تلاش‌های ناموفق بیش از حد مجاز است. لطفاً ۱۵ دقیقه دیگر دوباره تلاش کنید.",
        },
        { status: 429, headers: { "Retry-After": String(gate.retryAfterSec) } }
      );
    }

    const body = (await request.json()) as {
      name?: string;
      email?: string;
      mobile?: string;
      password?: string;
      role?: string;
    };
    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const mobile = normalizeDigits(body.mobile?.trim() || "");
    const password = body.password;
    const role = body.role === "employer" ? "employer" : "freelancer";

    if (!name || !email || !password || !mobile) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "نام، ایمیل، شماره موبایل و رمز عبور الزامی است." },
        { status: 400 }
      );
    }
    if (!/^09\d{9}$/.test(mobile)) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد (مثلاً 09123456789)." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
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
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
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
      mobile,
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
