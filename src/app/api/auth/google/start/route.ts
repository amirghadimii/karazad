import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  buildGoogleAuthUrl,
  buildGoogleState,
  getGoogleRedirectUri,
  isGoogleOAuthConfigured,
  type GoogleOAuthMode,
} from "@/lib/google-auth";

// GET /api/auth/google/start?mode=login|link
// mode=login (default): sign in with Google (existing, linked users only).
// mode=link: a LOGGED-IN user links their Google account (handled by the
// callback). If Google is not configured, redirect to login with a clear
// message — the button is hidden then anyway, so this is a backstop.
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const mode: GoogleOAuthMode =
      url.searchParams.get("mode") === "link" ? "link" : "login";

    if (!isGoogleOAuthConfigured()) {
      return NextResponse.redirect(
        new URL("/auth/login?google=unavailable", request.url)
      );
    }

    const state = buildGoogleState(mode);
    const authUrl = buildGoogleAuthUrl(getGoogleRedirectUri(request), state);
    const response = NextResponse.redirect(authUrl);
    response.cookies.set(GOOGLE_OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 10, // 10 minutes
    });
    return response;
  } catch (err) {
    return apiErrorResponse("GET /api/auth/google/start/route.ts", err);
  }
}
