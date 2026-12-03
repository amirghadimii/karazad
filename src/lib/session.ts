import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";

export const SESSION_COOKIE = "karazad_session";

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable is required.");
  }
  return secret;
}

export async function signSessionPayload(payload: string): Promise<string> {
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

export async function verifySessionToken(
  token: string
): Promise<{ userId: string; sessionVersion: number } | null> {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sigHex] = parts;
  const expected = await signSessionPayload(payload);
  if (expected !== `${payload}.${sigHex}`) return null;
  const sepIndex = payload.lastIndexOf(":");
  if (sepIndex <= 0) return null;
  const userId = payload.slice(0, sepIndex);
  const sessionVersion = Number(payload.slice(sepIndex + 1));
  if (!Number.isInteger(sessionVersion) || sessionVersion < 1) return null;
  return { userId, sessionVersion };
}

export async function verifyTokenAndLoadUser(token: string) {
  try {
    const session = await verifySessionToken(token);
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
