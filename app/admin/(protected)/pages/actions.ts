"use server";

import { revalidatePath, updateTag } from "next/cache";
import { and, count, eq, inArray, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { navItems, sitePages } from "@/db/schema";
import { requireUser } from "@/lib/auth/dal";
import { getSyncablePagePathFromNavHref } from "@/lib/pages/constants";

export type NavActionResult = { ok: true } | { ok: false; error: string };

const idSchema = z.coerce.number().int().positive();

function isValidHref(href: string): boolean {
  if (href.startsWith("/")) {
    // Tolak protocol-relative URL seperti //evil.com
    return !href.startsWith("//");
  }
  if (href.startsWith("https://")) {
    try {
      const url = new URL(href);
      return url.protocol === "https:" && Boolean(url.hostname);
    } catch {
      return false;
    }
  }
  return false;
}

function parseNavInput(formData: FormData):
  | {
      ok: true;
      data: {
        label: string;
        type: "link" | "dropdown";
        href: string | null;
        parentId: number | null;
        openInNewTab: boolean;
        isVisible: boolean;
      };
    }
  | { ok: false; error: string } {
  const label = String(formData.get("label") ?? "").trim();
  const typeRaw = String(formData.get("type") ?? "link");
  const hrefRaw = String(formData.get("href") ?? "").trim();
  const parentRaw = String(formData.get("parentId") ?? "").trim();
  const openInNewTab = formData.get("openInNewTab") === "on" || formData.get("openInNewTab") === "true";
  const isVisible = formData.get("isVisible") === "on" || formData.get("isVisible") === "true";

  if (!label) {
    return { ok: false, error: "Label menu wajib diisi" };
  }
  if (label.length > 100) {
    return { ok: false, error: "Label menu maksimal 100 karakter" };
  }
  if (typeRaw !== "link" && typeRaw !== "dropdown") {
    return { ok: false, error: "Tipe menu tidak valid" };
  }

  if (typeRaw === "dropdown") {
    if (hrefRaw !== "") {
      return { ok: false, error: "Menu bertipe Dropdown tidak boleh memiliki URL" };
    }
    if (parentRaw !== "") {
      return { ok: false, error: "Dropdown hanya boleh berada di level utama (maksimal 1 tingkat)" };
    }
    return {
      ok: true,
      data: {
        label,
        type: "dropdown",
        href: null,
        parentId: null,
        openInNewTab: false,
        isVisible,
      },
    };
  }

  // Tipe link
  if (!hrefRaw) {
    return { ok: false, error: "URL tujuan wajib diisi untuk menu bertipe Link" };
  }
  if (hrefRaw.length > 512) {
    return { ok: false, error: "URL tujuan maksimal 512 karakter" };
  }
  if (!isValidHref(hrefRaw)) {
    return { ok: false, error: "URL harus diawali '/' (internal) atau 'https://' (eksternal)" };
  }

  let parentId: number | null = null;
  if (parentRaw !== "") {
    const parsedParent = idSchema.safeParse(parentRaw);
    if (!parsedParent.success) {
      return { ok: false, error: "Induk dropdown tidak valid" };
    }
    parentId = parsedParent.data;
  }

  return {
    ok: true,
    data: {
      label,
      type: "link",
      href: hrefRaw,
      parentId,
      openInNewTab,
      isVisible,
    },
  };
}

async function validateParentIsGroup(parentId: number): Promise<NavActionResult> {
  const [parent] = await db
    .select({
      id: navItems.id,
      href: navItems.href,
      parentId: navItems.parentId,
    })
    .from(navItems)
    .where(eq(navItems.id, parentId))
    .limit(1);

  if (!parent) {
    return { ok: false, error: "Grup induk tidak ditemukan" };
  }
  if (parent.href !== null) {
    return { ok: false, error: "Induk harus berupa menu bertipe Dropdown" };
  }
  if (parent.parentId !== null) {
    return { ok: false, error: "Kedalaman menu maksimal 1 tingkat" };
  }
  return { ok: true };
}

async function getNextSortOrder(parentId: number | null): Promise<number> {
  const [row] = await db
    .select({
      maxOrder: sql<number | null>`MAX(${navItems.sortOrder})`,
    })
    .from(navItems)
    .where(parentId === null ? isNull(navItems.parentId) : eq(navItems.parentId, parentId));

  return row?.maxOrder === null || row?.maxOrder === undefined ? 0 : Number(row.maxOrder) + 1;
}

async function syncInternalNavHrefToSitePage(href: string | null, label: string) {
  const pagePath = getSyncablePagePathFromNavHref(href);
  if (!pagePath) return;

  await db
    .insert(sitePages)
    .values({
      path: pagePath,
      title: label.slice(0, 150),
      mode: "default",
    })
    .onDuplicateKeyUpdate({
      set: { path: pagePath },
    });

  updateTag("pages");
  updateTag(`page:${pagePath}`);
}

function revalidateNavigation() {
  updateTag("navigation");
  revalidatePath("/admin/pages");
}

export async function createNavItem(formData: FormData): Promise<NavActionResult> {
  await requireUser();

  const parsed = parseNavInput(formData);
  if (!parsed.ok) return parsed;

  const { label, href, parentId, openInNewTab, isVisible } = parsed.data;

  if (parentId !== null) {
    const parentCheck = await validateParentIsGroup(parentId);
    if (!parentCheck.ok) return parentCheck;
  }

  const sortOrder = await getNextSortOrder(parentId);

  await db.insert(navItems).values({
    label,
    href,
    parentId,
    openInNewTab,
    sortOrder,
    isVisible,
  });

  await syncInternalNavHrefToSitePage(href, label);

  revalidateNavigation();
  return { ok: true };
}

export async function updateNavItem(formData: FormData): Promise<NavActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { ok: false, error: "Item menu tidak valid" };
  }
  const id = parsedId.data;

  const [existing] = await db
    .select()
    .from(navItems)
    .where(eq(navItems.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, error: "Item menu tidak ditemukan" };
  }

  const parsed = parseNavInput(formData);
  if (!parsed.ok) return parsed;

  const { label, type, href, parentId, openInNewTab, isVisible } = parsed.data;

  if (parentId === id) {
    return { ok: false, error: "Menu tidak dapat menjadi induk bagi dirinya sendiri" };
  }

  // Jika item sebelumnya adalah grup dan ingin diubah menjadi link, pastikan tidak punya submenu
  if (existing.href === null && type === "link") {
    const [{ total }] = await db
      .select({ total: count() })
      .from(navItems)
      .where(eq(navItems.parentId, id));

    if (total > 0) {
      return {
        ok: false,
        error: "Grup yang masih memiliki submenu tidak bisa diubah menjadi Link",
      };
    }
  }

  if (parentId !== null) {
    const parentCheck = await validateParentIsGroup(parentId);
    if (!parentCheck.ok) return parentCheck;
  }

  const parentChanged = existing.parentId !== parentId;
  const sortOrder = parentChanged ? await getNextSortOrder(parentId) : existing.sortOrder;

  await db
    .update(navItems)
    .set({
      label,
      href,
      parentId,
      openInNewTab,
      sortOrder,
      isVisible,
    })
    .where(eq(navItems.id, id));

  await syncInternalNavHrefToSitePage(href, label);

  revalidateNavigation();
  return { ok: true };
}

export async function deleteNavItem(id: number): Promise<NavActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "Item menu tidak valid" };
  }

  const [existing] = await db
    .select({ id: navItems.id })
    .from(navItems)
    .where(eq(navItems.id, parsedId.data))
    .limit(1);

  if (!existing) {
    return { ok: false, error: "Item menu tidak ditemukan" };
  }

  const [{ total }] = await db
    .select({ total: count() })
    .from(navItems)
    .where(eq(navItems.parentId, parsedId.data));

  if (total > 0) {
    return {
      ok: false,
      error: "Grup ini masih memiliki submenu. Hapus atau pindahkan semua submenu terlebih dahulu.",
    };
  }

  await db.delete(navItems).where(eq(navItems.id, parsedId.data));

  revalidateNavigation();
  return { ok: true };
}

export async function toggleNavItemVisible(
  id: number,
  isVisible: boolean,
): Promise<NavActionResult> {
  await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "Item menu tidak valid" };
  }
  if (typeof isVisible !== "boolean") {
    return { ok: false, error: "Status visibilitas tidak valid" };
  }

  const [existing] = await db
    .select({ id: navItems.id })
    .from(navItems)
    .where(eq(navItems.id, parsedId.data))
    .limit(1);

  if (!existing) {
    return { ok: false, error: "Item menu tidak ditemukan" };
  }

  await db
    .update(navItems)
    .set({ isVisible })
    .where(eq(navItems.id, parsedId.data));

  revalidateNavigation();
  return { ok: true };
}

export async function reorderNavItems(
  parentId: number | null,
  orderedIds: number[],
): Promise<NavActionResult> {
  await requireUser();

  if (parentId !== null) {
    const parsedParent = idSchema.safeParse(parentId);
    if (!parsedParent.success) {
      return { ok: false, error: "Induk grup tidak valid" };
    }
  }

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return { ok: false, error: "Daftar urutan menu tidak valid" };
  }

  const cleanIds: number[] = [];
  const seen = new Set<number>();
  for (const raw of orderedIds) {
    const parsed = idSchema.safeParse(raw);
    if (!parsed.success || seen.has(parsed.data)) {
      return { ok: false, error: "Daftar urutan menu mengandung ID tidak valid atau duplikat" };
    }
    seen.add(parsed.data);
    cleanIds.push(parsed.data);
  }

  // Pastikan semua ID benar-benar berada pada level parentId yang sama
  const rows = await db
    .select({ id: navItems.id })
    .from(navItems)
    .where(
      and(
        parentId === null ? isNull(navItems.parentId) : eq(navItems.parentId, parentId),
        inArray(navItems.id, cleanIds),
      ),
    );

  if (rows.length !== cleanIds.length) {
    return { ok: false, error: "Beberapa item tidak berada pada level yang sama" };
  }

  await db.transaction(async (tx) => {
    for (let i = 0; i < cleanIds.length; i++) {
      await tx
        .update(navItems)
        .set({ sortOrder: i })
        .where(eq(navItems.id, cleanIds[i]));
    }
  });

  revalidateNavigation();
  return { ok: true };
}
