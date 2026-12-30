import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { navItems } from "@/db/schema";

export type AdminNavChild = {
  id: number;
  label: string;
  href: string;
  parentId: number;
  openInNewTab: boolean;
  sortOrder: number;
  isVisible: boolean;
};

export type AdminNavTopItem = {
  id: number;
  label: string;
  href: string | null;
  parentId: null;
  openInNewTab: boolean;
  sortOrder: number;
  isVisible: boolean;
  children: AdminNavChild[];
};

export async function getAdminNavTree(): Promise<AdminNavTopItem[]> {
  const rows = await db
    .select({
      id: navItems.id,
      label: navItems.label,
      href: navItems.href,
      parentId: navItems.parentId,
      openInNewTab: navItems.openInNewTab,
      sortOrder: navItems.sortOrder,
      isVisible: navItems.isVisible,
    })
    .from(navItems)
    .orderBy(asc(navItems.sortOrder), asc(navItems.id));

  const childrenByParent = new Map<number, AdminNavChild[]>();
  const topLevel: AdminNavTopItem[] = [];

  for (const row of rows) {
    if (row.parentId === null) {
      topLevel.push({
        id: row.id,
        label: row.label,
        href: row.href,
        parentId: null,
        openInNewTab: row.openInNewTab,
        sortOrder: row.sortOrder,
        isVisible: row.isVisible,
        children: [],
      });
    } else if (row.href !== null) {
      const list = childrenByParent.get(row.parentId) ?? [];
      list.push({
        id: row.id,
        label: row.label,
        href: row.href,
        parentId: row.parentId,
        openInNewTab: row.openInNewTab,
        sortOrder: row.sortOrder,
        isVisible: row.isVisible,
      });
      childrenByParent.set(row.parentId, list);
    }
  }

  for (const item of topLevel) {
    item.children = childrenByParent.get(item.id) ?? [];
  }

  return topLevel;
}
