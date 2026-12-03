import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { rateLimits } from "@/db/schema";

export const AUTH_LIMIT = 5;
export const AUTH_WINDOW_MS = 15 * 60 * 1000;

export const ACTION_LIMIT = 20;
export const ACTION_WINDOW_MS = 60 * 1000;

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const xff = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (xff) return xff;
  return "unknown";
}

export async function checkRateLimit(
  key: string,
  limit: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const db = await getDb();
  const now = Date.now();
  const [row] = await db
    .select()
    .from(rateLimits)
    .where(eq(rateLimits.key, key))
    .limit(1);

  if (!row || row.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (row.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((row.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export async function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const db = await getDb();
  const now = Date.now();
  const [row] = await db
    .select()
    .from(rateLimits)
    .where(eq(rateLimits.key, key))
    .limit(1);

  if (!row || row.resetAt <= now) {
    await db
      .insert(rateLimits)
      .values({ key, count: 1, resetAt: now + windowMs })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: { count: 1, resetAt: now + windowMs },
      });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (row.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((row.resetAt - now) / 1000)),
    };
  }

  await db
    .update(rateLimits)
    .set({ count: row.count + 1 })
    .where(eq(rateLimits.key, key));

  return { allowed: true, retryAfterSec: 0 };
}

export async function enforceActionRateLimit(
  userId: string
): Promise<Response | null> {
  const res = await consumeRateLimit(
    `act:${userId}`,
    ACTION_LIMIT,
    ACTION_WINDOW_MS
  );
  if (!res.allowed) {
    return Response.json(
      {
        error:
          "تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً یک دقیقه دیگر تلاش کنید.",
      },
      { status: 429, headers: { "Retry-After": String(res.retryAfterSec) } }
    );
  }
  return null;
}
