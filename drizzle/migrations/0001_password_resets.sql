CREATE TABLE `password_resets` (
	`id` text PRIMARY KEY NOT NULL,
	`mobile` text NOT NULL,
	`code_hash` text NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`expires_at` integer NOT NULL,
	`used_at` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_password_resets_mobile` ON `password_resets` (`mobile`);--> statement-breakpoint
