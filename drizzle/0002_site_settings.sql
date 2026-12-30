CREATE TABLE `site_settings` (
	`id` int NOT NULL,
	`default_page_title` varchar(150) NOT NULL DEFAULT 'CMS Starter',
	`favicon_url` varchar(512),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `site_settings_id` PRIMARY KEY(`id`)
);
