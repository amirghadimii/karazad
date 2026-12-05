import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { desc, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { users, projects, disputes } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const db = await getDb();
    const [allUsers, allProjects, allDisputes] = await Promise.all([
      db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          isBlocked: users.isBlocked,
          city: users.city,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(isNull(users.deletedAt))
        .orderBy(desc(users.createdAt)),
      db
        .select({
          id: projects.id,
          title: projects.title,
          status: projects.status,
          budgetMin: projects.budgetMin,
          budgetMax: projects.budgetMax,
          createdAt: projects.createdAt,
        })
        .from(projects)
        .where(isNull(projects.deletedAt))
        .orderBy(desc(projects.createdAt)),
      db.select().from(disputes).orderBy(desc(disputes.createdAt)),
    ]);

    return NextResponse.json({
      users: allUsers,
      projects: allProjects,
      disputes: allDisputes,
    });
  } catch (err) {
    return apiErrorResponse("GET /api/admin/overview/route.ts", err);
  }
}
