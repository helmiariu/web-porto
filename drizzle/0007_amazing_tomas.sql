ALTER TABLE `album_metadata` ADD `is_featured` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `album_metadata` ADD `is_hidden` integer DEFAULT false NOT NULL;