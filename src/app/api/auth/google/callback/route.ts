import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { createSessionCookie, getCurrentUser } from "@/lib/auth";
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  exchangeGoogleCodeForSub,
  getGoogleRedirectUri,
  parseGoogleState,
} from "@/lib/google-auth";

function loginRedirect(request: Request, reason: string): NextResponse {
  return NextResponse.redirect(
    new URL(`/auth/login?google=${reason}`, request.url)
  );
}

function dashboardRedirect(request: Request, reason: string): NextResponse {
  return NextResponse.redirect(
    new URL(`/dashboard?google=${reason}`, request.url)
  );
}

/** Clear the one-time state cookie on the way out (single-use state). */
function clearStateCookie(response: NextResponse): NextResponse {
  response.cookies.set(GOOGLE_OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

// GET /api/auth/google/callback?code=...&state=...
// Verifies the state round-trip, exchanges the code for the Google `sub`,
// then:
//   mode=login: looks the user up by google_sub ONLY. Found (+ not blocked)
//     → same session cookie as password login. NOT found → redirect to
//     login with ?google=not_linked and NOTHING is created (no user row,
//     no email stored — the sub is never persisted for unknown accounts).
//   mode=link: the currently logged-in user stores this google_sub, so
//     Google login works for them from then on. A sub already linked to
//     another account is rejected.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const stateParam = url.searchParams.get("state");
  const googleError = url.searchParams.get("error");

  if (googleError) {
    return loginRedirect(request, "cancelled");
  }

  const cookieStore = await cookies();
  const state = cookieStore.get(GOOGLE_OAUTH_STATE_COOKIE)?.value ?? null;
  const parsed = parseGoogleState(stateParam);

  // The state cookie must exist and match the returned state exactly.
  if (!parsed || !state || state !== stateParam) {
    return loginRedirect(request, "invalid_state");
  }

  if (!code) {
    return loginRedirect(request, "error");
  }

  let sub: string;
  try {
    sub = await exchangeGoogleCodeForSub(code, getGoogleRedirectUri(request));
  } catch (err) {
    console.error("Google callback exchange error:", err);
    return loginRedirect(request, "error");
  }

  const db = await getDb();

  if (parsed.mode === "link") {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return clearStateCookie(loginRedirect(request, "login_required"));
    }
    const [takenByOther] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.googleSub, sub))
      .limit(1);
    if (takenByOther && takenByOther.id !== currentUser.id) {
      return clearStateCookie(dashboardRedirect(request, "already_linked"));
    }
    await db
      .update(users)
      .set({ googleSub: sub })
      .where(eq(users.id, currentUser.id));
    return clearStateCookie(dashboardRedirect(request, "linked"));
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.googleSub, sub))
    .limit(1);

  // Existing users ONLY — unknown sub: no user is created, nothing stored.
  if (!user || user.deletedAt) {
    return clearStateCookie(loginRedirect(request, "not_linked"));
  }
  if (user.isBlocked === 1) {
    return clearStateCookie(loginRedirect(request, "blocked"));
  }

  await createSessionCookie(user.id);
  const dest = user.role === "admin" ? "/admin" : "/dashboard";
  return clearStateCookie(NextResponse.redirect(new URL(dest, request.url)));
}
