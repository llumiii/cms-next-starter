import "server-only";
import { asc, eq } from "drizzle-orm";
import type { Data } from "@puckeditor/core";
import { db } from "@/db";
import { sitePages } from "@/db/schema";

export type AdminSitePageRow = {
  id: number;
  path: string;
  title: string;
  mode: "default" | "custom";
  layoutId: number | null;
  hasPublishedData: boolean;
  publishedAt: string | null;
  updatedAt: string;
};

export type AdminSitePageEditorData = {
  id: number;
  path: string;
  title: string;
  mode: "default" | "custom";
  initialData: Data;
  publishedAt: string | null;
};

const EMPTY_PUCK_DATA: Data = {
  content: [],
  root: { props: {} },
};

export async function listSitePages(): Promise<AdminSitePageRow[]> {
  const rows = await db
    .select({
      id: sitePages.id,
      path: sitePages.path,
      title: sitePages.title,
      mode: sitePages.mode,
      layoutId: sitePages.layoutId,
      publishedData: sitePages.publishedData,
      publishedAt: sitePages.publishedAt,
      updatedAt: sitePages.updatedAt,
    })
    .from(sitePages)
    .orderBy(asc(sitePages.id));

  return rows.map((r) => ({
    id: r.id,
    path: r.path,
    title: r.title,
    mode: r.mode,
    layoutId: r.layoutId,
    hasPublishedData: r.publishedData !== null,
    publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function getSitePageById(
  id: number,
): Promise<AdminSitePageEditorData | null> {
  const [row] = await db
    .select({
      id: sitePages.id,
      path: sitePages.path,
      title: sitePages.title,
      mode: sitePages.mode,
      data: sitePages.data,
      publishedData: sitePages.publishedData,
      publishedAt: sitePages.publishedAt,
    })
    .from(sitePages)
    .where(eq(sitePages.id, id))
    .limit(1);

  if (!row) return null;

  const raw = row.data ?? row.publishedData ?? EMPTY_PUCK_DATA;
  const initialData = JSON.parse(JSON.stringify(raw)) as Data;

  return {
    id: row.id,
    path: row.path,
    title: row.title,
    mode: row.mode,
    initialData,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
  };
}
