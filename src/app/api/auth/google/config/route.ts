import { NextResponse } from "next/server";
import { isGoogleOAuthConfigured } from "@/lib/google-auth";

// Public, secret-free: the login page hides the Google button until
// credentials are configured, so it never points at a dead end.
export async function GET() {
  return NextResponse.json({ configured: isGoogleOAuthConfigured() });
}
