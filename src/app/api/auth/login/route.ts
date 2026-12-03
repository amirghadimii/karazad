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

    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!email || !password) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "ایمیل و رمز عبور الزامی است." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user || user.deletedAt) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "ایمیل یا رمز عبور نادرست است." },
        { status: 401 }
      );
    }

    if (user.isBlocked === 1) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "حساب کاربری شما مسدود شده است." },
        { status: 403 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "ایمیل یا رمز عبور نادرست است." },
        { status: 401 }
      );
    }

    await createSessionCookie(user.id);
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "خطای سرور در ورود." }, { status: 500 });
  }
}
