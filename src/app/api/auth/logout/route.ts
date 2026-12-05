import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (user) {
      const db = await getDb();
      await db
        .update(users)
        .set({ sessionVersion: sql`${users.sessionVersion} + 1` })
        .where(eq(users.id, user.id));
    }
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse("POST /api/auth/logout/route.ts", err);
  }
}
