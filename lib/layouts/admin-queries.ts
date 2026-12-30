import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import type { Data } from "@puckeditor/core";
import { db } from "@/db";
import { siteLayouts } from "@/db/schema";

export type AdminSiteLayoutRow = {
  id: number;
  name: string;
  slug: string;
  isDefault: boolean;
  hasPublishedData: boolean;
  publishedAt: string | null;
  updatedAt: string;
};

export type AdminSiteLayoutEditorData = {
  id: number;
  name: string;
  slug: string;
  isDefault: boolean;
  initialData: Data;
  publishedAt: string | null;
};

export const DEFAULT_LAYOUT_PUCK_DATA: Data = {
  content: [
    {
      type: "Navbar",
      props: {
        id: "layout-navbar-default",
        brandName: "CMS Starter",
        brandSubtitle: "Visual CMS",
        logoSrc: "",
        background: "white",
        transparentOnHome: true,
      },
    },
    {
      type: "PageContent",
      props: {
        id: "layout-content-default",
      },
    },
    {
      type: "Footer",
      props: {
        id: "layout-footer-default",
        background: "slate-800",
        logoSrc: "",
        brandName: "My Company",
        address: "Jl. Contoh No. 123\nJakarta, Indonesia",
        phone: "(021) 000 0000",
        showMap: false,
        mapUrl: "",
      },
    },
  ],
  root: { props: {} },
};

export async function listSiteLayouts(): Promise<AdminSiteLayoutRow[]> {
  const rows = await db
    .select({
      id: siteLayouts.id,
      name: siteLayouts.name,
      slug: siteLayouts.slug,
      isDefault: siteLayouts.isDefault,
      publishedData: siteLayouts.publishedData,
      publishedAt: siteLayouts.publishedAt,
      updatedAt: siteLayouts.updatedAt,
    })
    .from(siteLayouts)
    .orderBy(desc(siteLayouts.isDefault), asc(siteLayouts.id));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    isDefault: r.isDefault,
    hasPublishedData: r.publishedData !== null,
    publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function getSiteLayoutById(
  id: number,
): Promise<AdminSiteLayoutEditorData | null> {
  const [row] = await db
    .select({
      id: siteLayouts.id,
      name: siteLayouts.name,
      slug: siteLayouts.slug,
      isDefault: siteLayouts.isDefault,
      data: siteLayouts.data,
      publishedData: siteLayouts.publishedData,
      publishedAt: siteLayouts.publishedAt,
    })
    .from(siteLayouts)
    .where(eq(siteLayouts.id, id))
    .limit(1);

  if (!row) return null;

  const raw = row.data ?? row.publishedData ?? DEFAULT_LAYOUT_PUCK_DATA;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    isDefault: row.isDefault,
    initialData: JSON.parse(JSON.stringify(raw)) as Data,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
  };
}
