import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        mobile: user.mobile,
        googleLinked: Boolean(user.googleSub),
        role: user.role,
        isBlocked: user.isBlocked,
      },
    });
  } catch (err) {
    return apiErrorResponse("GET /api/auth/me/route.ts", err);
  }
}
