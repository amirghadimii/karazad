import { cookies } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import {
  SESSION_COOKIE,
  signSessionPayload,
  verifyTokenAndLoadUser,
} from "@/lib/session";

export async function createSessionCookie(userId: string) {
  const db = await getDb();
  const [updated] = await db
    .update(users)
    .set({ sessionVersion: sql`${users.sessionVersion} + 1` })
    .where(eq(users.id, userId))
    .returning({ sessionVersion: users.sessionVersion });
  const sessionVersion = updated?.sessionVersion ?? 1;
  const token = await signSessionPayload(`${userId}:${sessionVersion}`);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    return await verifyTokenAndLoadUser(token);
  } catch (err) {
    if (err instanceof Error && err.message.includes("SESSION_SECRET")) {
      throw err;
    }
    return null;
  }
}
