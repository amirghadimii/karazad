import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifyTokenAndLoadUser } from "@/lib/session";

function applySecurityHeaders(response: NextResponse, cspHeader: string) {
  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  return response;
}

export async function middleware(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const cspHeader = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' https://static.cloudflareinsights.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self' https://cloudflareinsights.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const { pathname } = request.nextUrl;
  const isAdminApi =
    pathname === "/api/admin" || pathname.startsWith("/api/admin/");
  const isAdminPage =
    pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminApi || isAdminPage) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const user = token ? await verifyTokenAndLoadUser(token) : null;
    if (!user || user.role !== "admin") {
      if (isAdminApi) {
        return applySecurityHeaders(
          NextResponse.json(
            { error: "دسترسی فقط برای مدیر مجاز است." },
            { status: 403 }
          ),
          cspHeader
        );
      }
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/auth/login", request.url)),
        cspHeader
      );
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  return applySecurityHeaders(response, cspHeader);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|avatars/|covers/|fonts/).*)",
  ],
};
