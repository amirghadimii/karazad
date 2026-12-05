import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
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
import { normalizeUsername } from "@/lib/username";

// F6 — login by MOBILE or USERNAME (+ password). Email login is removed.
// The identifier is resolved by shape: a normalized 09xxxxxxxxx number is
// a mobile, anything else is a username. Wrong-password and unknown-account
// failures return the SAME 401 shape so the response never reveals whether
// the account exists. Rate-limit + lockout behaviour is unchanged.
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
      identifier?: string;
      password?: string;
    };
    const identifier = body.identifier?.trim();
    const password = body.password;

    if (!identifier || !password) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "شماره موبایل یا نام کاربری و رمز عبور الزامی است." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const mobile = normalizeDigits(identifier).replace(/[\s-]/g, "");
    const [user] = /^09\d{9}$/.test(mobile)
      ? await db
          .select()
          .from(users)
          .where(eq(users.mobile, mobile))
          .limit(1)
      : await db
          .select()
          .from(users)
          .where(eq(users.username, normalizeUsername(identifier)))
          .limit(1);

    // Same 401 for "no such account" and "wrong password": no enumeration.
    if (!user || user.deletedAt) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "شماره موبایل/نام کاربری یا رمز عبور نادرست است." },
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
        { error: "شماره موبایل/نام کاربری یا رمز عبور نادرست است." },
        { status: 401 }
      );
    }

    await createSessionCookie(user.id);
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        mobile: user.mobile,
        role: user.role,
      },
    });
  } catch (err) {
    return apiErrorResponse("POST /api/auth/login", err, "خطای سرور در ورود.");
  }
}
