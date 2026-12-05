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
import { USERNAME_RE, normalizeUsername } from "@/lib/username";

// F6 — registration is MOBILE-ONLY. No email is collected, asked for, or
// stored: new users get email NULL. Required: name, mobile, username,
// password ≥ 8, role. Username is the second login handle (with mobile).

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `auth:${ip}`;
    const gate = await checkRateLimit(rateKey, AUTH_LIMIT);
    if (!gate.allowed) {
      return NextResponse.json(
        {
          error:
            "تعداد تلاش‌های احراز هویت بیش از حد مجاز است. لطفاً ۱۵ دقیقه دیگر دوباره تلاش کنید.",
        },
        { status: 429, headers: { "Retry-After": String(gate.retryAfterSec) } }
      );
    }

    const body = (await request.json()) as {
      name?: string;
      username?: string;
      mobile?: string;
      password?: string;
      role?: string;
    };
    const name = body.name?.trim();
    const username = normalizeUsername(body.username ?? "");
    const mobile = normalizeDigits(body.mobile?.trim() || "").replace(
      /[\s-]/g,
      ""
    );
    const password = body.password;
    const role = body.role === "employer" ? "employer" : "freelancer";

    if (!name || !username || !password || !mobile) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "نام، نام کاربری، شماره موبایل و رمز عبور الزامی است." },
        { status: 400 }
      );
    }
    if (!USERNAME_RE.test(username)) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        {
          error:
            "نام کاربری باید ۳ تا ۳۰ کاراکتر و فقط شامل حروف، عدد و _ . - باشد (بدون فاصله).",
        },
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
    const [byMobile] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.mobile, mobile))
      .limit(1);
    if (byMobile) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "این شماره موبایل قبلاً ثبت شده است." },
        { status: 409 }
      );
    }

    const [byUsername] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    if (byUsername) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "این نام کاربری قبلاً ثبت شده است." },
        { status: 409 }
      );
    }

    const id = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);
    await db.insert(users).values({
      id,
      name,
      email: null,
      username,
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

    await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
    await createSessionCookie(id);
    return NextResponse.json(
      {
        user: { id, name, username, mobile, role },
      },
      { status: 201 }
    );
  } catch (err) {
    return apiErrorResponse("POST /api/auth/register", err, "خطای سرور در ثبت‌نام.");
  }
}
