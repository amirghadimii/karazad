import { sqliteTable, text, integer, real, index, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  // F6 — email is OPTIONAL (legacy users keep theirs, new users have NULL).
  // Registration is mobile-only; login is by mobile or username.
  email: text("email").unique(),
  // F6 — unique login handle (3–30 chars, stored lowercased).
  username: text("username").unique(),
  // F6 — Google account id (the `sub` claim) for Google login, existing
  // users ONLY. No email from Google is ever stored.
  googleSub: text("google_sub").unique(),
  mobile: text("mobile"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("freelancer"), // employer | freelancer | admin
  isBlocked: integer("is_blocked").notNull().default(0),
  sessionVersion: integer("session_version").notNull().default(1),
  avatar: text("avatar"),
  title: text("title"),
  bio: text("bio"),
  city: text("city"),
  skills: text("skills").notNull().default("[]"), // JSON array of strings
  ratingAvg: real("rating_avg").notNull().default(0),
  ratingCount: integer("rating_count").notNull().default(0),
  completedProjects: integer("completed_projects").notNull().default(0),
  createdAt: text("created_at").notNull(),
  deletedAt: text("deleted_at"),
});

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").notNull(),
  description: text("description").notNull(),
});

export const projects = sqliteTable(
  "projects",
  {
    id: text("id").primaryKey(),
    employerId: text("employer_id").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    categoryId: text("category_id").notNull(),
    description: text("description").notNull(),
    budgetMin: integer("budget_min").notNull(),
    budgetMax: integer("budget_max").notNull(),
    budgetType: text("budget_type").notNull().default("fixed"), // fixed | hourly
    deadline: text("deadline").notNull(),
    skills: text("skills").notNull().default("[]"),
    status: text("status").notNull().default("open"), // open | in_progress | pending_review | revision_requested | disputed | completed | cancelled | closed
    revisionCount: integer("revision_count").notNull().default(0),
    isPrivate: integer("is_private").notNull().default(0),
    invitedFreelancerId: text("invited_freelancer_id"),
    createdAt: text("created_at").notNull(),
    deletedAt: text("deleted_at"),
  },
  (table) => [
    index("idx_projects_status").on(table.status),
    index("idx_projects_category_id").on(table.categoryId),
    index("idx_projects_created_at").on(table.createdAt),
  ]
);

export const proposals = sqliteTable("proposals", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  freelancerId: text("freelancer_id").notNull(),
  amount: integer("amount").notNull(),
  durationDays: integer("duration_days").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("pending"), // pending | accepted | rejected | withdrawn
  createdAt: text("created_at").notNull(),
});

export const agreements = sqliteTable(
  "agreements",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull(),
    employerId: text("employer_id").notNull(),
    freelancerId: text("freelancer_id").notNull(),
    agreedAmount: integer("agreed_amount").notNull(),
    status: text("status").notNull().default("active"), // active | completed | cancelled
    createdAt: text("created_at").notNull(),
    completedAt: text("completed_at"),
  },
  (table) => [uniqueIndex("uq_agreements_project_id").on(table.projectId)]
);

export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  senderId: text("sender_id").notNull(),
  body: text("body").notNull(),
  attachmentUrl: text("attachment_url"),
  createdAt: text("created_at").notNull(),
});

export const deliveries = sqliteTable("deliveries", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  freelancerId: text("freelancer_id").notNull(),
  fileUrl: text("file_url"),
  note: text("note").notNull(),
  status: text("status").notNull().default("submitted"), // submitted | approved | revision_requested
  createdAt: text("created_at").notNull(),
});

export const reviews = sqliteTable("reviews", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  reviewerId: text("reviewer_id").notNull(),
  revieweeId: text("reviewee_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  createdAt: text("created_at").notNull(),
});

export const disputes = sqliteTable("disputes", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  openedById: text("opened_by_id").notNull(),
  reason: text("reason").notNull(),
  evidence: text("evidence"),
  status: text("status").notNull().default("open"), // open | resolved
  resolution: text("resolution"), // continue_revision | cancel_agreement | complete_approved
  adminNote: text("admin_note"),
  resolvedById: text("resolved_by_id"),
  createdAt: text("created_at").notNull(),
  resolvedAt: text("resolved_at"),
});

export const notifications = sqliteTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  link: text("link"),
  isRead: integer("is_read").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const contests = sqliteTable("contests", {
  id: text("id").primaryKey(),
  employerId: text("employer_id").notNull(),
  title: text("title").notNull(),
  categoryId: text("category_id").notNull(),
  description: text("description").notNull(),
  prizeAmount: integer("prize_amount").notNull(),
  deadline: text("deadline").notNull(),
  status: text("status").notNull().default("open"), // open | completed
  winnerSubmissionId: text("winner_submission_id"),
  createdAt: text("created_at").notNull(),
});

export const contestSubmissions = sqliteTable("contest_submissions", {
  id: text("id").primaryKey(),
  contestId: text("contest_id").notNull(),
  freelancerId: text("freelancer_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  fileUrl: text("file_url"),
  createdAt: text("created_at").notNull(),
});

export const services = sqliteTable("services", {
  id: text("id").primaryKey(),
  freelancerId: text("freelancer_id").notNull(),
  title: text("title").notNull(),
  categoryId: text("category_id").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  deliveryDays: integer("delivery_days").notNull(),
  createdAt: text("created_at").notNull(),
});

export const invitations = sqliteTable("invitations", {
  id: text("id").primaryKey(),
  employerId: text("employer_id").notNull(),
  freelancerId: text("freelancer_id").notNull(),
  projectId: text("project_id").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("pending"), // pending | accepted | rejected
  createdAt: text("created_at").notNull(),
});

export const rateLimits = sqliteTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: integer("reset_at").notNull(),
});

// Phase 4 — real forgot/reset password flow (mobile SMS code).
// The 6-digit code is NEVER stored in plaintext: only its SHA-256 hash.
// One row = one code; a code is single-use (used_at set on success or on
// exhausting attempts) and expires 15 minutes after creation.
export const passwordResets = sqliteTable(
  "password_resets",
  {
    id: text("id").primaryKey(),
    mobile: text("mobile").notNull(),
    codeHash: text("code_hash").notNull(),
    attempts: integer("attempts").notNull().default(0),
    expiresAt: integer("expires_at").notNull(), // epoch ms
    usedAt: text("used_at"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [index("idx_password_resets_mobile").on(table.mobile)]
);

export const uploads = sqliteTable("uploads", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  createdAt: text("created_at").notNull(),
});

export const uploadChunks = sqliteTable("upload_chunks", {
  id: text("id").primaryKey(),
  uploadId: text("upload_id").notNull(),
  chunkIndex: integer("chunk_index").notNull(),
  data: text("data").notNull(),
});
