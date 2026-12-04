// Shared constants and helpers for the mobile password-reset flow (Phase 4).

// 6-digit numeric code, valid 15 minutes, max 5 verification attempts,
// then the code is invalidated. At most 3 codes requested per mobile per hour.
export const RESET_CODE_LENGTH = 6;
export const RESET_CODE_TTL_MS = 15 * 60 * 1000;
export const RESET_MAX_ATTEMPTS = 5;
export const RESET_REQUESTS_PER_MOBILE_PER_HOUR = 3;
export const RESET_REQUEST_WINDOW_MS = 60 * 60 * 1000;

export function generateResetCode(): string {
  // crypto.getRandomValues works in Node and in the Cloudflare Workers
  // runtime (unlike Node-only crypto.randomInt).
  const [n] = crypto.getRandomValues(new Uint32Array(1));
  return String(n % 1_000_000).padStart(RESET_CODE_LENGTH, "0");
}

export async function hashResetCode(code: string): Promise<string> {
  // SHA-256 hex digest. The plaintext code is never stored or logged
  // (except the dev-only server log in src/lib/sms.ts).
  const data = new TextEncoder().encode(code);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
