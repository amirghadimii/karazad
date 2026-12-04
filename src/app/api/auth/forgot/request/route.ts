import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { passwordResets, users } from "@/db/schema";
import { sendResetCode } from "@/lib/sms";
import {
  RESET_CODE_TTL_MS,
  RESET_REQUESTS_PER_MOBILE_PER_HOUR,
  RESET_REQUEST_WINDOW_MS,
  generateResetCode,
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

// Generic response used for every outcome: it never reveals whether the
// mobile is registered, so an attacker cannot enumerate accounts.
const GENERIC_MESSAGE =
  "اگر این شماره موبایل در پروژه‌آزاد ثبت شده باشد، کد بازیابی برای آن ارسال می‌شود.";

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

    const body = (await request.json()) as { mobile?: string };
    const mobile = normalizeDigits(body.mobile?.trim() || "");

    if (!/^09\d{9}$/.test(mobile)) {
      await consumeRateLimit(rateKey, AUTH_LIMIT, AUTH_WINDOW_MS);
      return NextResponse.json(
        { error: "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد (مثلاً 09123456789)." },
        { status: 400 }
      );
    }

    // Per-mobile throttle: at most 3 codes per hour, even for unregistered
    // numbers, so the endpoint cannot be used to spam one number.
    const mobileGate = await consumeRateLimit(
      `forgot:${mobile}`,
      RESET_REQUESTS_PER_MOBILE_PER_HOUR,
      RESET_REQUEST_WINDOW_MS
    );
    if (!mobileGate.allowed) {
      return NextResponse.json(
        {
          error:
            "تعداد درخواست کد برای این شماره بیش از حد مجاز است. لطفاً یک ساعت دیگر دوباره تلاش کنید.",
        },
        { status: 429, headers: { "Retry-After": String(mobileGate.retryAfterSec) } }
      );
    }

    const db = await getDb();
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.mobile, mobile))
      .limit(1);

    // Only registered, live accounts get a code — but the response is the
    // same generic message either way.
    if (user) {
      // Invalidate any previous unused codes for this mobile (single live code).
      await db
        .delete(passwordResets)
        .where(
          and(
            eq(passwordResets.mobile, mobile),
            isNull(passwordResets.usedAt)
          )
        );

      const code = generateResetCode();
      await db.insert(passwordResets).values({
        id: crypto.randomUUID(),
        mobile,
        codeHash: await hashResetCode(code),
        attempts: 0,
        expiresAt: Date.now() + RESET_CODE_TTL_MS,
        createdAt: new Date().toISOString(),
      });

      const sent = await sendResetCode(mobile, code);
      if (!sent.ok) {
        // No SMS provider is configured yet (see src/lib/sms.ts). The code
        // stays valid in the DB for when delivery is wired; the client
        // still gets the generic message so nothing is leaked.
        console.error(
          `Password reset code created for ${mobile} but SMS delivery failed: ${sent.error}`
        );
      }
    }

    return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
  } catch (err) {
    console.error("Forgot-password request error:", err);
    return NextResponse.json(
      { error: "خطای سرور در درخواست بازیابی رمز عبور." },
      { status: 500 }
    );
  }
}
