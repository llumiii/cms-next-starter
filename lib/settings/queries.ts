import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";

export const SITE_SETTINGS_ID = 1;
export const DEFAULT_SITE_TITLE = "CMS Starter";

export type SiteSettings = {
  defaultPageTitle: string;
  faviconUrl: string | null;
};

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("days");

  try {
    const [row] = await db
      .select({
        defaultPageTitle: siteSettings.defaultPageTitle,
        faviconUrl: siteSettings.faviconUrl,
      })
      .from(siteSettings)
      .where(eq(siteSettings.id, SITE_SETTINGS_ID))
      .limit(1);

    if (!row) {
      return {
        defaultPageTitle: DEFAULT_SITE_TITLE,
        faviconUrl: null,
      };
    }

    return {
      defaultPageTitle: row.defaultPageTitle.trim() || DEFAULT_SITE_TITLE,
      faviconUrl: row.faviconUrl?.trim() || null,
    };
  } catch {
    return {
      defaultPageTitle: DEFAULT_SITE_TITLE,
      faviconUrl: null,
    };
  }
}
