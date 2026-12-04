// F6 — username rules (shared by the register + login APIs).
// A username is the second login handle (with mobile): 3–30 chars, letters
// (Latin or Persian), digits, _ . - ; no spaces. Stored lowercased so
// login is case-insensitive.
export const USERNAME_RE = /^[\p{L}\p{N}._-]{3,30}$/u;

export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}
