import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

// POST /api/auth/google/unlink — logged-in user removes their linked
// Google account (clears google_sub). Google login stops working for them
// until they link again; password login is unaffected.
export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفاً ابتدا وارد شوید." },
        { status: 401 }
      );
    }
    const db = await getDb();
    await db
      .update(users)
      .set({ googleSub: null })
      .where(eq(users.id, user.id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse("POST /api/auth/google/unlink/route.ts", err);
  }
}
