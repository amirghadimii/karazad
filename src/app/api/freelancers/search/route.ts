import { NextResponse } from "next/server";
import { and, eq, isNull, or } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { buildSafeContainsFilter, normalizeSearchQuery } from "@/lib/search";

// Search freelancers by name or mobile for the private-project picker.
// Authenticated only, at most 10 rows, and never returns contact details.
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
  }

  const q = normalizeSearchQuery(new URL(request.url).searchParams.get("q"));
  if (q.length < 2) {
    return NextResponse.json({ freelancers: [] });
  }

  try {
    const db = await getDb();
    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        title: users.title,
        ratingAvg: users.ratingAvg,
        completedProjects: users.completedProjects,
      })
      .from(users)
      .where(
        and(
          eq(users.role, "freelancer"),
          eq(users.isBlocked, 0),
          isNull(users.deletedAt),
          or(
            buildSafeContainsFilter(users.name, q),
            buildSafeContainsFilter(users.mobile, q)
          )!
        )
      )
      .limit(10);

    return NextResponse.json({ freelancers: rows });
  } catch (err) {
    console.error("GET /api/freelancers/search error:", err);
    return NextResponse.json(
      { error: "خطا در جست‌وجوی فریلنسرها." },
      { status: 500 }
    );
  }
}
