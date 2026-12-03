import { cookies } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";

const SESSION_COOKIE = "karazad_session";

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable is required.");
  }
  return secret;
}

async function sign(payload: string): Promise<string> {
  const secret = getSessionSecret();
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  const sigHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${payload}.${sigHex}`;
}

async function verify(
  token: string
): Promise<{ userId: string; sessionVersion: number } | null> {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sigHex] = parts;
  const expected = await sign(payload);
  if (expected !== `${payload}.${sigHex}`) return null;
  const sepIndex = payload.lastIndexOf(":");
  if (sepIndex <= 0) return null;
  const userId = payload.slice(0, sepIndex);
  const sessionVersion = Number(payload.slice(sepIndex + 1));
  if (!Number.isInteger(sessionVersion) || sessionVersion < 1) return null;
  return { userId, sessionVersion };
}

export async function createSessionCookie(userId: string) {
  const db = await getDb();
  const [updated] = await db
    .update(users)
    .set({ sessionVersion: sql`${users.sessionVersion} + 1` })
    .where(eq(users.id, userId))
    .returning({ sessionVersion: users.sessionVersion });
  const sessionVersion = updated?.sessionVersion ?? 1;
  const token = await sign(`${userId}:${sessionVersion}`);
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
    const session = await verify(token);
    if (!session) return null;
    const db = await getDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);
    if (
      !user ||
      user.deletedAt ||
      user.isBlocked === 1 ||
      user.sessionVersion !== session.sessionVersion
    ) {
      return null;
    }
    return user;
  } catch (err) {
    if (err instanceof Error && err.message.includes("SESSION_SECRET")) {
      throw err;
    }
    return null;
  }
}
