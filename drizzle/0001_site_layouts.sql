CREATE TABLE `site_layouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`slug` varchar(150) NOT NULL,
	`is_default` boolean NOT NULL DEFAULT false,
	`data` json,
	`published_data` json,
	`published_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `site_layouts_id` PRIMARY KEY(`id`),
	CONSTRAINT `site_layouts_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `site_pages` ADD `layout_id` int;--> statement-breakpoint
ALTER TABLE `site_pages` ADD CONSTRAINT `site_pages_layout_id_site_layouts_id_fk` FOREIGN KEY (`layout_id`) REFERENCES `site_layouts`(`id`) ON DELETE set null ON UPDATE no action;