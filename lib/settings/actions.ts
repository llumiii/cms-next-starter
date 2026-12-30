"use server";

import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireUser } from "@/lib/auth/dal";
import { isSafeImageSrc } from "@/lib/puck/validation";
import { SITE_SETTINGS_ID } from "./queries";

export type SiteSettingsActionResult =
  | { ok: true }
  | { ok: false; error: string };

export type UploadFaviconResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");
const MAX_FAVICON_SIZE = 2 * 1024 * 1024; // 2 MB

const ALLOWED_FAVICON_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

function resolveFaviconExt(file: File): string | null {
  const byMime = ALLOWED_FAVICON_EXT[file.type];
  if (byMime) return byMime;

  // Some browsers send empty or application/octet-stream MIME type for .ico files
  if (
    (!file.type || file.type === "application/octet-stream") &&
    file.name.toLowerCase().endsWith(".ico")
  ) {
    return "ico";
  }

  return null;
}

export async function uploadFavicon(
  formData: FormData,
): Promise<UploadFaviconResult> {
  await requireUser();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "File favicon wajib dipilih" };
  }

  const ext = resolveFaviconExt(file);
  if (!ext) {
    return {
      ok: false,
      error: "Tipe file harus ICO, PNG, SVG, JPG, atau WEBP",
    };
  }

  if (file.size > MAX_FAVICON_SIZE) {
    return { ok: false, error: "Ukuran favicon maksimal 2 MB" };
  }

  const name = `${randomUUID()}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(
    path.join(UPLOAD_DIR, name),
    Buffer.from(await file.arrayBuffer()),
  );

  return { ok: true, url: `/uploads/${name}` };
}

export async function updateSiteSettings(
  formData: FormData,
): Promise<SiteSettingsActionResult> {
  await requireUser();

  const defaultPageTitle = String(
    formData.get("defaultPageTitle") ?? "",
  ).trim();
  const faviconRaw = String(formData.get("faviconUrl") ?? "").trim();

  if (!defaultPageTitle) {
    return { ok: false, error: "Default page title wajib diisi" };
  }

  if (defaultPageTitle.length > 150) {
    return {
      ok: false,
      error: "Default page title maksimal 150 karakter",
    };
  }

  let faviconUrl: string | null = null;
  if (faviconRaw) {
    if (faviconRaw.length > 512) {
      return { ok: false, error: "URL favicon maksimal 512 karakter" };
    }
    if (!isSafeImageSrc(faviconRaw)) {
      return { ok: false, error: "URL favicon tidak valid" };
    }
    faviconUrl = faviconRaw;
  }

  await db
    .insert(siteSettings)
    .values({
      id: SITE_SETTINGS_ID,
      defaultPageTitle,
      faviconUrl,
    })
    .onDuplicateKeyUpdate({
      set: {
        defaultPageTitle,
        faviconUrl,
      },
    });

  updateTag("site-settings");
  revalidatePath("/", "layout");
  revalidatePath("/admin/site-settings");

  return { ok: true };
}
