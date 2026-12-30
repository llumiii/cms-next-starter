import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { eq } from "drizzle-orm";
import type { Data } from "@puckeditor/core";
import { db } from "@/db";
import { sitePages } from "@/db/schema";

export type DynamicPageResult = {
  title: string;
  path: string;
  mode: "default" | "custom";
  layoutId: number | null;
  publishedData: Data | null;
};

export async function getPageRender(
  path: string,
): Promise<{ data: Data | null; layoutId: number | null }> {
  "use cache";
  cacheTag("pages");
  cacheTag(`page:${path}`);
  cacheLife("days");

  const [row] = await db
    .select({
      mode: sitePages.mode,
      layoutId: sitePages.layoutId,
      publishedData: sitePages.publishedData,
    })
    .from(sitePages)
    .where(eq(sitePages.path, path))
    .limit(1);

  if (!row) return { data: null, layoutId: null };

  return {
    layoutId: row.layoutId,
    data:
      row.mode === "custom" && row.publishedData
        ? (JSON.parse(JSON.stringify(row.publishedData)) as Data)
        : null,
  };
}

export async function getDynamicPage(
  path: string,
): Promise<DynamicPageResult | null> {
  "use cache";
  cacheTag("pages");
  cacheTag(`page:${path}`);
  cacheLife("days");

  const [row] = await db
    .select({
      title: sitePages.title,
      path: sitePages.path,
      mode: sitePages.mode,
      layoutId: sitePages.layoutId,
      publishedData: sitePages.publishedData,
    })
    .from(sitePages)
    .where(eq(sitePages.path, path))
    .limit(1);

  if (!row) return null;

  return {
    title: row.title,
    path: row.path,
    mode: row.mode,
    layoutId: row.layoutId,
    publishedData:
      row.mode === "custom" && row.publishedData
        ? (JSON.parse(JSON.stringify(row.publishedData)) as Data)
        : null,
  };
}
