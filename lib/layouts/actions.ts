"use server";

import { revalidatePath, updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { siteLayouts, sitePages } from "@/db/schema";
import { requireUser } from "@/lib/auth/dal";
import { validatePuckDataPayload } from "@/lib/puck/validation";
import { DEFAULT_LAYOUT_PUCK_DATA } from "./admin-queries";

export type LayoutActionResult = { ok: true } | { ok: false; error: string };

const idSchema = z.coerce.number().int().positive();

function slugifyLayout(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function revalidateLayoutCaches(id?: number) {
  updateTag("layouts");
  updateTag("pages");
  if (id !== undefined) {
    updateTag(`layout:${id}`);
    revalidatePath(`/page/layout/edit/${id}`);
  }
  revalidatePath("/admin/pages");
}

export async function createLayout(
  formData: FormData,
): Promise<LayoutActionResult> {
  await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const slugRaw = String(formData.get("slug") ?? "").trim();
  const slug = slugifyLayout(slugRaw || name);

  if (!name) {
    return { ok: false, error: "Nama layout wajib diisi" };
  }
  if (name.length > 150) {
    return { ok: false, error: "Nama layout maksimal 150 karakter" };
  }
  if (!slug || slug.length > 150) {
    return { ok: false, error: "Slug layout tidak valid" };
  }

  const [existing] = await db
    .select({ id: siteLayouts.id })
    .from(siteLayouts)
    .where(eq(siteLayouts.slug, slug))
    .limit(1);

  if (existing) {
    return { ok: false, error: `Slug layout '${slug}' sudah digunakan` };
  }

  const [anyLayout] = await db
    .select({ id: siteLayouts.id })
    .from(siteLayouts)
    .limit(1);

  await db.insert(siteLayouts).values({
    name,
    slug,
    isDefault: !anyLayout,
    data: DEFAULT_LAYOUT_PUCK_DATA as unknown as Record<string, unknown>,
    publishedData: null,
  });

  revalidateLayoutCaches();
  return { ok: true };
}

export async function setDefaultLayout(id: number): Promise<LayoutActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "ID layout tidak valid" };
  }

  const [row] = await db
    .select({ id: siteLayouts.id })
    .from(siteLayouts)
    .where(eq(siteLayouts.id, parsedId.data))
    .limit(1);

  if (!row) {
    return { ok: false, error: "Layout tidak ditemukan" };
  }

  await db.transaction(async (tx) => {
    await tx.update(siteLayouts).set({ isDefault: false });
    await tx
      .update(siteLayouts)
      .set({ isDefault: true })
      .where(eq(siteLayouts.id, row.id));
  });

  revalidateLayoutCaches(row.id);
  return { ok: true };
}

export async function deleteLayout(id: number): Promise<LayoutActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "ID layout tidak valid" };
  }

  const [row] = await db
    .select({ id: siteLayouts.id, isDefault: siteLayouts.isDefault })
    .from(siteLayouts)
    .where(eq(siteLayouts.id, parsedId.data))
    .limit(1);

  if (!row) {
    return { ok: false, error: "Layout tidak ditemukan" };
  }

  if (row.isDefault) {
    return {
      ok: false,
      error: "Layout default tidak dapat dihapus. Jadikan layout lain sebagai default terlebih dahulu.",
    };
  }

  await db.delete(siteLayouts).where(eq(siteLayouts.id, row.id));

  revalidateLayoutCaches(row.id);
  return { ok: true };
}

export async function saveLayoutDraft(
  id: number,
  data: unknown,
): Promise<LayoutActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "ID layout tidak valid" };
  }

  const [row] = await db
    .select({ id: siteLayouts.id })
    .from(siteLayouts)
    .where(eq(siteLayouts.id, parsedId.data))
    .limit(1);

  if (!row) {
    return { ok: false, error: "Layout tidak ditemukan" };
  }

  const validated = validatePuckDataPayload(data);
  if (!validated.ok) return validated;

  await db
    .update(siteLayouts)
    .set({ data: validated.serialized })
    .where(eq(siteLayouts.id, row.id));

  revalidatePath(`/page/layout/edit/${row.id}`);
  return { ok: true };
}

export async function publishLayout(
  id: number,
  data: unknown,
): Promise<LayoutActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "ID layout tidak valid" };
  }

  const [row] = await db
    .select({ id: siteLayouts.id })
    .from(siteLayouts)
    .where(eq(siteLayouts.id, parsedId.data))
    .limit(1);

  if (!row) {
    return { ok: false, error: "Layout tidak ditemukan" };
  }

  const validated = validatePuckDataPayload(data);
  if (!validated.ok) return validated;

  await db
    .update(siteLayouts)
    .set({
      data: validated.serialized,
      publishedData: validated.serialized,
      publishedAt: new Date(),
    })
    .where(eq(siteLayouts.id, row.id));

  revalidateLayoutCaches(row.id);
  return { ok: true };
}

export async function setPageLayout(
  pageId: number,
  layoutId: number | null,
): Promise<LayoutActionResult> {
  await requireUser();

  const parsedPageId = idSchema.safeParse(pageId);
  if (!parsedPageId.success) {
    return { ok: false, error: "ID halaman tidak valid" };
  }

  if (layoutId !== null) {
    const parsedLayoutId = idSchema.safeParse(layoutId);
    if (!parsedLayoutId.success) {
      return { ok: false, error: "ID layout tidak valid" };
    }
    const [layout] = await db
      .select({ id: siteLayouts.id })
      .from(siteLayouts)
      .where(eq(siteLayouts.id, parsedLayoutId.data))
      .limit(1);
    if (!layout) {
      return { ok: false, error: "Layout tidak ditemukan" };
    }
  }

  const [page] = await db
    .select({ id: sitePages.id, path: sitePages.path })
    .from(sitePages)
    .where(eq(sitePages.id, parsedPageId.data))
    .limit(1);

  if (!page) {
    return { ok: false, error: "Halaman tidak ditemukan" };
  }

  await db
    .update(sitePages)
    .set({ layoutId })
    .where(eq(sitePages.id, page.id));

  updateTag("pages");
  updateTag(`page:${page.path}`);
  revalidatePath("/admin/pages");
  return { ok: true };
}
