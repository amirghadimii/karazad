import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { isGoogleOAuthConfigured } from "@/lib/google-auth";

// Public, secret-free: the login page hides the Google button until
// credentials are configured, so it never points at a dead end.
export async function GET() {
  try {
    return NextResponse.json({ configured: isGoogleOAuthConfigured() });
  } catch (err) {
    return apiErrorResponse("GET /api/auth/google/config/route.ts", err);
  }
}
