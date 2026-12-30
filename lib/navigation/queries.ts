import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { navItems } from "@/db/schema";
import {
  DEFAULT_NAV_ITEMS,
  type PublicNavChild,
  type PublicNavItem,
} from "./defaults";

export async function getNavItems(): Promise<PublicNavItem[]> {
  "use cache";
  cacheTag("navigation");
  cacheLife("days");

  const visibleRows = await db
    .select({
      id: navItems.id,
      label: navItems.label,
      href: navItems.href,
      parentId: navItems.parentId,
      openInNewTab: navItems.openInNewTab,
      sortOrder: navItems.sortOrder,
    })
    .from(navItems)
    .where(eq(navItems.isVisible, true))
    .orderBy(asc(navItems.sortOrder), asc(navItems.id));

  if (visibleRows.length === 0) {
    const [anyRow] = await db
      .select({ id: navItems.id })
      .from(navItems)
      .limit(1);
    if (!anyRow) {
      return DEFAULT_NAV_ITEMS.map((item) =>
        item.type === "link"
          ? { ...item }
          : { ...item, children: item.children.map((c) => ({ ...c })) },
      );
    }
    return [];
  }

  const childrenByParent = new Map<number, PublicNavChild[]>();
  const topLevel: typeof visibleRows = [];

  for (const row of visibleRows) {
    if (row.parentId === null) {
      topLevel.push(row);
    } else if (row.href !== null) {
      const list = childrenByParent.get(row.parentId) ?? [];
      list.push({
        id: row.id,
        label: row.label,
        href: row.href,
        openInNewTab: row.openInNewTab,
      });
      childrenByParent.set(row.parentId, list);
    }
  }

  const tree: PublicNavItem[] = [];

  for (const row of topLevel) {
    if (row.href !== null) {
      tree.push({
        id: row.id,
        type: "link",
        label: row.label,
        href: row.href,
        openInNewTab: row.openInNewTab,
      });
    } else {
      const children = childrenByParent.get(row.id) ?? [];
      // Grup tanpa child yang tampil tidak dikembalikan agar dropdown tidak pernah kosong
      if (children.length > 0) {
        tree.push({
          id: row.id,
          type: "dropdown",
          label: row.label,
          children,
        });
      }
    }
  }

  return tree;
}
