import { mysqlTable, int, varchar, datetime, timestamp, bigint, index, boolean, mysqlEnum, json, type AnyMySqlColumn } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  nik: varchar("nik", { length: 16 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  passwordChanged: boolean("password_changed").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const sessions = mysqlTable("sessions", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: datetime("expires_at").notNull(),
});

export const pageViews = mysqlTable(
  "page_views",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    path: varchar("path", { length: 255 }).notNull(),
    visitorId: varchar("visitor_id", { length: 36 }).notNull(),
    createdAt: datetime("created_at").notNull(),
  },
  (t) => [index("created_at_idx").on(t.createdAt)],
);

export const loginAttempts = mysqlTable(
  "login_attempts",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    identifier: varchar("identifier", { length: 100 }).notNull(),
    createdAt: datetime("created_at").notNull(),
  },
  (t) => [index("identifier_created_idx").on(t.identifier, t.createdAt)],
);

export const navItems = mysqlTable(
  "nav_items",
  {
    id: int("id").autoincrement().primaryKey(),
    label: varchar("label", { length: 100 }).notNull(),
    href: varchar("href", { length: 512 }),
    parentId: int("parent_id").references((): AnyMySqlColumn => navItems.id, { onDelete: "restrict" }),
    openInNewTab: boolean("open_in_new_tab").notNull().default(false),
    sortOrder: int("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("nav_parent_sort_idx").on(t.parentId, t.sortOrder)],
);

export const siteLayouts = mysqlTable("site_layouts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  slug: varchar("slug", { length: 150 }).notNull().unique(),
  isDefault: boolean("is_default").notNull().default(false),
  data: json("data").$type<Record<string, unknown> | null>(),
  publishedData: json("published_data").$type<Record<string, unknown> | null>(),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const sitePages = mysqlTable("site_pages", {
  id: int("id").autoincrement().primaryKey(),
  path: varchar("path", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 150 }).notNull(),
  mode: mysqlEnum("mode", ["default", "custom"]).notNull().default("default"),
  layoutId: int("layout_id").references(() => siteLayouts.id, { onDelete: "set null" }),
  data: json("data").$type<Record<string, unknown> | null>(),
  publishedData: json("published_data").$type<Record<string, unknown> | null>(),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const siteSettings = mysqlTable("site_settings", {
  id: int("id").primaryKey(),
  defaultPageTitle: varchar("default_page_title", { length: 150 }).notNull().default("CMS Starter"),
  faviconUrl: varchar("favicon_url", { length: 512 }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
