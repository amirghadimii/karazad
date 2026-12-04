-- F6 auth — mobile-only registration, mobile/username login, Google login
-- for existing users only (2026-12-04).
--
-- SQLite cannot drop a NOT NULL constraint, so `users` is rebuilt:
--   * `email` becomes NULLABLE (existing emails are preserved as-is;
--     new users get NULL — no email is collected any more).
--   * new `username` (unique login handle) and `google_sub` (Google `sub`
--     claim only; no Google email is ever stored) columns.
--   * the admin account gets username 'admin' so password login keeps
--     working for it after email login is removed (seed accounts have no
--     mobile; see the UPDATE at the end).
-- All rows are copied 1:1, including `mobile` and `session_version`.
-- There are NO foreign keys referencing `users`, so the rebuild is safe.
-- NOTE: no UNIQUE index is created on `mobile` on purpose — registration
-- never enforced mobile uniqueness before, so production may hold
-- duplicates and a unique index could fail the migration. Mobile
-- uniqueness is enforced in the register API for new accounts.
CREATE TABLE `users_new` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text,
	`username` text,
	`google_sub` text,
	`mobile` text,
	`password_hash` text NOT NULL,
	`role` text DEFAULT 'freelancer' NOT NULL,
	`is_blocked` integer DEFAULT 0 NOT NULL,
	`session_version` integer DEFAULT 1 NOT NULL,
	`avatar` text,
	`title` text,
	`bio` text,
	`city` text,
	`skills` text DEFAULT '[]' NOT NULL,
	`rating_avg` real DEFAULT 0 NOT NULL,
	`rating_count` integer DEFAULT 0 NOT NULL,
	`completed_projects` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`deleted_at` text
);
--> statement-breakpoint
INSERT INTO `users_new` (`id`, `name`, `email`, `mobile`, `password_hash`, `role`, `is_blocked`, `session_version`, `avatar`, `title`, `bio`, `city`, `skills`, `rating_avg`, `rating_count`, `completed_projects`, `created_at`, `deleted_at`)
SELECT `id`, `name`, `email`, `mobile`, `password_hash`, `role`, `is_blocked`, `session_version`, `avatar`, `title`, `bio`, `city`, `skills`, `rating_avg`, `rating_count`, `completed_projects`, `created_at`, `deleted_at` FROM `users`;
--> statement-breakpoint
DROP TABLE `users`;
--> statement-breakpoint
ALTER TABLE `users_new` RENAME TO `users`;
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_google_sub_unique` ON `users` (`google_sub`);
--> statement-breakpoint
UPDATE `users` SET `username` = 'admin' WHERE `id` = (SELECT `id` FROM `users` WHERE `role` = 'admin' AND `username` IS NULL ORDER BY `created_at` ASC LIMIT 1);
