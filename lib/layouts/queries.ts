import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, eq, isNotNull } from "drizzle-orm";
import type { Data } from "@puckeditor/core";
import { db } from "@/db";
import { siteLayouts } from "@/db/schema";

export type LayoutRenderResult = {
  id: number;
  name: string;
  data: Data;
};

export async function getLayoutRender(
  layoutId?: number | null,
): Promise<LayoutRenderResult | null> {
  "use cache";
  cacheTag("layouts");
  if (layoutId) {
    cacheTag(`layout:${layoutId}`);
  }
  cacheLife("days");

  if (layoutId) {
    const [specific] = await db
      .select({
        id: siteLayouts.id,
        name: siteLayouts.name,
        publishedData: siteLayouts.publishedData,
      })
      .from(siteLayouts)
      .where(
        and(eq(siteLayouts.id, layoutId), isNotNull(siteLayouts.publishedData)),
      )
      .limit(1);

    if (specific?.publishedData) {
      return {
        id: specific.id,
        name: specific.name,
        data: JSON.parse(JSON.stringify(specific.publishedData)) as Data,
      };
    }
  }

  // Fallback ke layout default yang sudah dipublish
  const [defaultRow] = await db
    .select({
      id: siteLayouts.id,
      name: siteLayouts.name,
      publishedData: siteLayouts.publishedData,
    })
    .from(siteLayouts)
    .where(
      and(eq(siteLayouts.isDefault, true), isNotNull(siteLayouts.publishedData)),
    )
    .limit(1);

  if (!defaultRow?.publishedData) return null;

  return {
    id: defaultRow.id,
    name: defaultRow.name,
    data: JSON.parse(JSON.stringify(defaultRow.publishedData)) as Data,
  };
}
