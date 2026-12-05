import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { agreements, projects } from "@/db/schema";

export async function getProjectAccess(projectId: string, userId: string) {
  try {
    const db = await getDb();
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project || project.deletedAt) {
      return { db, project: null, agreement: null, isParty: false };
    }

    const [agreement] = await db
      .select()
      .from(agreements)
      .where(eq(agreements.projectId, projectId))
      .limit(1);

    const activeAgreement =
      agreement && agreement.status !== "cancelled" ? agreement : null;

    const isParty =
      project.employerId === userId || activeAgreement?.freelancerId === userId;

    return { db, project, agreement: activeAgreement, isParty };
  } catch (err) {
    console.error("getProjectAccess error:", err);
    return {
      db: null as unknown as Awaited<ReturnType<typeof getDb>>,
      project: null,
      agreement: null,
      isParty: false,
    };
  }
}
