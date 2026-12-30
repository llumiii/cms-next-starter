import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, eq, isNotNull } from "drizzle-orm";
import type { Data } from "@puckeditor/core";
import { db } from "@/db";
import { sitePages } from "@/db/schema";

export type DynamicPageResult = {
  title: string;
  path: string;
  mode: "default" | "custom";
  publishedData: Data | null;
};

export async function getPageRender(path: string): Promise<{ data: Data } | null> {
  "use cache";
  cacheTag("pages");
  cacheTag(`page:${path}`);
  cacheLife("days");

  const [row] = await db
    .select({
      publishedData: sitePages.publishedData,
    })
    .from(sitePages)
    .where(
      and(
        eq(sitePages.path, path),
        eq(sitePages.mode, "custom"),
        isNotNull(sitePages.publishedData),
      ),
    )
    .limit(1);

  if (!row || !row.publishedData) return null;

  // Return plain object (never returns draft `data`)
  return { data: JSON.parse(JSON.stringify(row.publishedData)) as Data };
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
    publishedData:
      row.mode === "custom" && row.publishedData
        ? (JSON.parse(JSON.stringify(row.publishedData)) as Data)
        : null,
  };
}
