// F6 — Google OAuth (existing users ONLY) via the standard OAuth2
// authorization-code flow, implemented directly with fetch — no auth
// library dependency.
//
// Rules (user decision 2026-12-03, locked):
//   * Google login works ONLY for users who already have an account and
//     have linked their Google account (their `google_sub` is stored).
//   * NO auto-create: an unknown Google `sub` creates NOTHING — no user
//     row, no email stored. Only the `sub` claim is ever used; the email
//     Google returns is discarded, never read into a variable.
//   * The Google button is hidden until credentials are configured
//     (see isGoogleOAuthConfigured).
//
// Setup the user must do (Cloudflare secrets, never committed):
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
//   (optional) GOOGLE_REDIRECT_URI — must match EXACTLY what is registered
//   in Google Cloud Console > APIs & Services > Credentials > OAuth client
//   > Authorized redirect URIs. If unset, the callback URL is derived from
//   the request origin, so BOTH of these must be registered:
//     https://karazad.amir-ghadimiiiii.workers.dev/api/auth/google/callback
//     https://projeazad.ir/api/auth/google/callback
//   The test-only GOOGLE_*_URL overrides below exist so the token exchange
//   can be pointed at a local mock server in local tests; they default to
//   Google's real endpoints and must NOT be set in production.

const GOOGLE_AUTH_URL =
  process.env.GOOGLE_AUTH_URL ?? "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL =
  process.env.GOOGLE_TOKEN_URL ?? "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL =
  process.env.GOOGLE_USERINFO_URL ??
  "https://openidconnect.googleapis.com/v1/userinfo";

export const GOOGLE_OAUTH_STATE_COOKIE = "google_oauth_state";

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
}

export function getGoogleRedirectUri(request: Request): string {
  if (process.env.GOOGLE_REDIRECT_URI) return process.env.GOOGLE_REDIRECT_URI;
  return `${new URL(request.url).origin}/api/auth/google/callback`;
}

export type GoogleOAuthMode = "login" | "link";

/** state = "<mode>.<random>" — the cookie stores the same value so the
 *  callback can verify the round-trip (CSRF protection). */
export function buildGoogleState(mode: GoogleOAuthMode): string {
  return `${mode}.${crypto.randomUUID()}`;
}

export function parseGoogleState(
  state: string | null
): { mode: GoogleOAuthMode; nonce: string } | null {
  if (!state) return null;
  const dot = state.indexOf(".");
  if (dot <= 0) return null;
  const mode = state.slice(0, dot);
  const nonce = state.slice(dot + 1);
  if (mode !== "login" && mode !== "link") return null;
  if (!nonce) return null;
  return { mode, nonce };
}

export function buildGoogleAuthUrl(
  redirectUri: string,
  state: string
): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid",
    state,
    prompt: "select_account",
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

/**
 * Exchange the authorization code for the Google `sub` of the signed-in
 * Google account. Returns the `sub` only — nothing else from Google's
 * userinfo response (in particular NOT the email) is kept.
 * Throws on any failure (bad code, bad client, network error).
 */
export async function exchangeGoogleCodeForSub(
  code: string,
  redirectUri: string
): Promise<string> {
  const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }).toString(),
  });
  if (!tokenRes.ok) {
    throw new Error(`Google token exchange failed: ${tokenRes.status}`);
  }
  const token = (await tokenRes.json()) as { access_token?: string };
  if (!token.access_token) {
    throw new Error("Google token response has no access_token");
  }
  const infoRes = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!infoRes.ok) {
    throw new Error(`Google userinfo failed: ${infoRes.status}`);
  }
  const info = (await infoRes.json()) as { sub?: unknown };
  if (typeof info.sub !== "string" || !info.sub) {
    throw new Error("Google userinfo has no sub");
  }
  return info.sub;
}
