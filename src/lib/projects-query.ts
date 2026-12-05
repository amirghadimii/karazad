import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  isNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { getDb } from "@/db";
import { categories, projects, users } from "@/db/schema";
import { buildSafeContainsFilter, normalizeSearchQuery } from "@/lib/search";

export type ProjectQueryOptions = {
  q?: string;
  category?: string; // slug or id
  status?: string;
  minBudget?: number;
  maxBudget?: number;
  sort?: string;
  page?: number;
  limit?: number;
};

export async function queryProjectsPage(opts: ProjectQueryOptions) {
  const db = await getDb();
  const q = normalizeSearchQuery(opts.q);
  const category = opts.category?.trim() || "";
  const status = opts.status?.trim() || "";
  const sort = opts.sort || "newest";
  const limit = Math.min(50, Math.max(1, Number(opts.limit) || 12));
  const requestedPage = Math.max(1, Number(opts.page) || 1);

  const conditions = [isNull(projects.deletedAt), eq(projects.isPrivate, 0)];
  if (q) {
    conditions.push(
      or(
        buildSafeContainsFilter(projects.title, q),
        buildSafeContainsFilter(projects.description, q)
      )!
    );
  }
  if (category) {
    conditions.push(
      or(eq(categories.slug, category), eq(projects.categoryId, category))!
    );
  }
  if (status && status !== "all") {
    conditions.push(eq(projects.status, status));
  }
  if (opts.minBudget && !Number.isNaN(opts.minBudget)) {
    conditions.push(gte(projects.budgetMax, opts.minBudget));
  }
  if (opts.maxBudget && !Number.isNaN(opts.maxBudget)) {
    conditions.push(lte(projects.budgetMin, opts.maxBudget));
  }

  const whereClause = and(...conditions);

  const orderByCol =
    sort === "budget_desc"
      ? desc(projects.budgetMax)
      : sort === "budget_asc"
      ? asc(projects.budgetMin)
      : sort === "deadline"
      ? asc(projects.deadline)
      : desc(projects.createdAt);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(projects)
    .leftJoin(categories, eq(projects.categoryId, categories.id))
    .where(whereClause);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * limit;

  const rows = await db
    .select({
      id: projects.id,
      title: projects.title,
      slug: projects.slug,
      description: projects.description,
      categoryId: projects.categoryId,
      categorySlug: categories.slug,
      categoryName: categories.name,
      skills: projects.skills,
      budgetMin: projects.budgetMin,
      budgetMax: projects.budgetMax,
      budgetType: projects.budgetType,
      deadline: projects.deadline,
      status: projects.status,
      createdAt: projects.createdAt,
      employerId: projects.employerId,
      employerName: users.name,
      proposalCount: sql<number>`(SELECT COUNT(*) FROM proposals WHERE proposals.project_id = ${projects.id})`,
    })
    .from(projects)
    .leftJoin(categories, eq(projects.categoryId, categories.id))
    .leftJoin(users, eq(projects.employerId, users.id))
    .where(whereClause)
    .orderBy(orderByCol)
    .limit(limit)
    .offset(offset);

  return {
    projects: rows,
    total,
    page,
    limit,
    totalPages,
  };
}
