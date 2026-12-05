import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import bcrypt from "bcryptjs";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { passwordResets, users } from "@/db/schema";
import {
  RESET_MAX_ATTEMPTS,
  hashResetCode,
} from "@/lib/password-reset";
import {
  AUTH_LIMIT,
  AUTH_WINDOW_MS,
  checkRateLimit,
  consumeRateLimit,
  getClientIp,
} from "@/lib/rate-limit";
import { normalizeDigits } from "@/lib/upload";

// Generic code error: never distinguish "no code", "expired", "wrong code"
// or "attempts exhausted" — all of them mean the code cannot be used.
const INVALID_CODE_MESSAGE = "کد بازیابی نامعتبر است یا منقضی شده است.";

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
      mobile?: string;
      code?: string;
      password?: string;
    };
    const mobile = normalizeDigits(body.mobile?.trim() || "");
    const code = normalizeDigits(body.code?.trim() || "");
    const password = body.password;

    if (!/^09\d{9}$/.test(mobile) || !/^\d{6}$/.test(code) || !password) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "شماره موبایل، کد ۶ رقمی و رمز عبور جدید الزامی است." },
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
    const [row] = await db
      .select()
      .from(passwordResets)
      .where(
        and(
          eq(passwordResets.mobile, mobile),
          isNull(passwordResets.usedAt)
        )
      )
      .orderBy(desc(passwordResets.createdAt))
      .limit(1);

    if (!row || row.expiresAt <= Date.now()) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      if (row) {
        // Expired code: invalidate it so it can never be used.
        await db
          .update(passwordResets)
          .set({ usedAt: new Date().toISOString() })
          .where(eq(passwordResets.id, row.id));
      }
      return NextResponse.json({ error: INVALID_CODE_MESSAGE }, { status: 400 });
    }

    if (row.attempts >= RESET_MAX_ATTEMPTS) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      await db
        .update(passwordResets)
        .set({ usedAt: new Date().toISOString() })
        .where(eq(passwordResets.id, row.id));
      return NextResponse.json({ error: INVALID_CODE_MESSAGE }, { status: 400 });
    }

    const codeHash = await hashResetCode(code);
    if (codeHash !== row.codeHash) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      const attempts = row.attempts + 1;
      await db
        .update(passwordResets)
        .set({
          attempts,
          // Exhausted: invalidate the code immediately.
          ...(attempts >= RESET_MAX_ATTEMPTS
            ? { usedAt: new Date().toISOString() }
            : {}),
        })
        .where(eq(passwordResets.id, row.id));
      return NextResponse.json({ error: INVALID_CODE_MESSAGE }, { status: 400 });
    }

    // Code is correct: find the account it was issued for.
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.mobile, mobile))
      .limit(1);
    if (!user) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json({ error: INVALID_CODE_MESSAGE }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Single-use: mark the code used first, then rotate the password and
    // bump sessionVersion so every existing session is invalidated.
    await db
      .update(passwordResets)
      .set({ usedAt: new Date().toISOString() })
      .where(eq(passwordResets.id, row.id));
    await db
      .update(users)
      .set({
        passwordHash,
        sessionVersion: sql`${users.sessionVersion} + 1`,
      })
      .where(eq(users.id, user.id));

    return NextResponse.json({
      ok: true,
      message: "رمز عبور با موفقیت تغییر کرد. اکنون می‌توانید وارد شوید.",
    });
  } catch (err) {
    console.error("Password reset error:", err);
    return NextResponse.json(
      { error: "خطای سرور در بازیابی رمز عبور." },
      { status: 500 }
    );
  }
}
