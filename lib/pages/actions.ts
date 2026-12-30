"use server";

import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { revalidatePath, updateTag } from "next/cache";
import { eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { navItems, sitePages } from "@/db/schema";
import { requireUser } from "@/lib/auth/dal";
import { validatePuckDataPayload } from "@/lib/puck/validation";
import { BUILTIN_PAGE_PATHS, isCreatablePagePath } from "./constants";

export type PageActionResult = { ok: true } | { ok: false; error: string };
export type UploadPageImageResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB (sama seperti change-media)
const ALLOWED_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

const idSchema = z.coerce.number().int().positive();
const modeSchema = z.enum(["default", "custom"]);

function revalidatePageCaches(pagePath: string, id?: number) {
  updateTag("pages");
  updateTag(`page:${pagePath}`);
  revalidatePath("/admin/pages");
  if (id !== undefined) {
    revalidatePath(`/page/edit/${id}`);
  }
}

export async function setPageMode(
  id: number,
  mode: "default" | "custom",
): Promise<PageActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "ID halaman tidak valid" };
  }

  const parsedMode = modeSchema.safeParse(mode);
  if (!parsedMode.success) {
    return { ok: false, error: "Mode tampilan tidak valid" };
  }

  const [row] = await db
    .select({
      id: sitePages.id,
      path: sitePages.path,
      publishedData: sitePages.publishedData,
    })
    .from(sitePages)
    .where(eq(sitePages.id, parsedId.data))
    .limit(1);

  if (!row) {
    return { ok: false, error: "Halaman tidak ditemukan" };
  }

  if (parsedMode.data === "custom" && row.publishedData === null) {
    return {
      ok: false,
      error: "Belum ada hasil publish. Buka editor lalu publish dulu.",
    };
  }

  await db
    .update(sitePages)
    .set({ mode: parsedMode.data })
    .where(eq(sitePages.id, row.id));

  revalidatePageCaches(row.path, row.id);
  return { ok: true };
}

export async function publishPage(
  id: number,
  data: unknown,
): Promise<PageActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "ID halaman tidak valid" };
  }

  const [row] = await db
    .select({ id: sitePages.id, path: sitePages.path })
    .from(sitePages)
    .where(eq(sitePages.id, parsedId.data))
    .limit(1);

  if (!row) {
    return { ok: false, error: "Halaman tidak ditemukan" };
  }

  const validated = validatePuckDataPayload(data);
  if (!validated.ok) return validated;

  await db
    .update(sitePages)
    .set({
      data: validated.serialized,
      publishedData: validated.serialized,
      publishedAt: new Date(),
    })
    .where(eq(sitePages.id, row.id));

  revalidatePageCaches(row.path, row.id);
  return { ok: true };
}

export async function saveDraft(
  id: number,
  data: unknown,
): Promise<PageActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "ID halaman tidak valid" };
  }

  const [row] = await db
    .select({ id: sitePages.id, path: sitePages.path })
    .from(sitePages)
    .where(eq(sitePages.id, parsedId.data))
    .limit(1);

  if (!row) {
    return { ok: false, error: "Halaman tidak ditemukan" };
  }

  const validated = validatePuckDataPayload(data);
  if (!validated.ok) return validated;

  await db
    .update(sitePages)
    .set({ data: validated.serialized })
    .where(eq(sitePages.id, row.id));

  revalidatePath(`/page/edit/${row.id}`);
  return { ok: true };
}

export async function uploadPageImage(
  formData: FormData,
): Promise<UploadPageImageResult> {
  await requireUser();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "File gambar wajib dipilih" };
  }

  const ext = ALLOWED_EXT[file.type];
  if (!ext) {
    return { ok: false, error: "Tipe file harus PNG, JPG, WEBP, atau SVG" };
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return { ok: false, error: "Ukuran gambar maksimal 5 MB" };
  }

  const name = `${randomUUID()}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));

  return { ok: true, url: `/uploads/${name}` };
}

export async function createSitePage(
  formData: FormData,
): Promise<PageActionResult> {
  await requireUser();

  const title = String(formData.get("title") ?? "").trim();
  const pathRaw = String(formData.get("path") ?? "").trim();
  const addToNavbar =
    formData.get("addToNavbar") === "on" || formData.get("addToNavbar") === "true";
  const parentRaw = String(formData.get("parentId") ?? "").trim();

  if (!title) {
    return { ok: false, error: "Judul halaman wajib diisi" };
  }
  if (title.length > 150) {
    return { ok: false, error: "Judul halaman maksimal 150 karakter" };
  }

  const parsedPath = isCreatablePagePath(pathRaw);
  if (!parsedPath.ok) return parsedPath;

  const [existing] = await db
    .select({ id: sitePages.id })
    .from(sitePages)
    .where(eq(sitePages.path, parsedPath.path))
    .limit(1);

  if (existing) {
    return { ok: false, error: `Path '${parsedPath.path}' sudah digunakan oleh halaman lain` };
  }

  let parentId: number | null = null;
  if (addToNavbar && parentRaw !== "") {
    const parsedParent = idSchema.safeParse(parentRaw);
    if (!parsedParent.success) {
      return { ok: false, error: "Induk dropdown tidak valid" };
    }
    const [parent] = await db
      .select({ id: navItems.id, href: navItems.href, parentId: navItems.parentId })
      .from(navItems)
      .where(eq(navItems.id, parsedParent.data))
      .limit(1);
    if (!parent || parent.href !== null || parent.parentId !== null) {
      return { ok: false, error: "Induk navbar harus berupa grup Dropdown" };
    }
    parentId = parent.id;
  }

  await db.transaction(async (tx) => {
    await tx.insert(sitePages).values({
      path: parsedPath.path,
      title,
      mode: "default",
    });

    if (addToNavbar) {
      const [maxRow] = await tx
        .select({ maxOrder: sql<number | null>`MAX(${navItems.sortOrder})` })
        .from(navItems)
        .where(parentId === null ? isNull(navItems.parentId) : eq(navItems.parentId, parentId));

      const nextOrder =
        maxRow?.maxOrder === null || maxRow?.maxOrder === undefined
          ? 0
          : Number(maxRow.maxOrder) + 1;

      await tx.insert(navItems).values({
        label: title.slice(0, 100),
        href: parsedPath.path,
        parentId,
        openInNewTab: false,
        sortOrder: nextOrder,
        isVisible: true,
      });
    }
  });

  revalidatePageCaches(parsedPath.path);
  if (addToNavbar) {
    updateTag("navigation");
  }
  return { ok: true };
}

export async function deleteSitePage(id: number): Promise<PageActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "ID halaman tidak valid" };
  }

  const [row] = await db
    .select({ id: sitePages.id, path: sitePages.path })
    .from(sitePages)
    .where(eq(sitePages.id, parsedId.data))
    .limit(1);

  if (!row) {
    return { ok: false, error: "Halaman tidak ditemukan" };
  }

  if (BUILTIN_PAGE_PATHS.has(row.path)) {
    return { ok: false, error: "Halaman bawaan website tidak dapat dihapus" };
  }

  await db.delete(sitePages).where(eq(sitePages.id, row.id));

  revalidatePageCaches(row.path, row.id);
  return { ok: true };
}
