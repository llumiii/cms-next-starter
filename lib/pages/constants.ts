export const BUILTIN_PAGE_PATHS = new Set<string>(["/"]);

const RESERVED_EXACT_PATHS = new Set<string>([
  "/admin",
  "/api",
  "/page",
  "/uploads",
  "/_next",
]);

const RESERVED_PREFIXES = ["/admin/", "/api/", "/page/", "/uploads/", "/_next/"];

const SLUG_PATH_REGEX = /^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

export function normalizePagePath(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed === "/") return "/";
  return trimmed.replace(/\/+$/, "").toLowerCase();
}

export function isReservedPagePath(path: string): boolean {
  const normalized = normalizePagePath(path);
  if (RESERVED_EXACT_PATHS.has(normalized)) return true;
  return RESERVED_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

export function isCreatablePagePath(
  raw: string,
): { ok: true; path: string } | { ok: false; error: string } {
  const normalized = normalizePagePath(raw);
  if (!normalized.startsWith("/")) {
    return { ok: false, error: "Path harus diawali tanda '/'" };
  }
  if (normalized === "/") {
    return { ok: false, error: "Path '/' sudah digunakan oleh halaman Home" };
  }
  if (isReservedPagePath(normalized)) {
    return {
      ok: false,
      error: `Path '${normalized}' tidak dapat digunakan karena merupakan rute sistem`,
    };
  }
  if (normalized.length > 255) {
    return { ok: false, error: "Path maksimal 255 karakter" };
  }
  if (!SLUG_PATH_REGEX.test(normalized)) {
    return {
      ok: false,
      error:
        "Path hanya boleh berisi huruf kecil, angka, tanda hubung (-), dan '/' (contoh: /promo-baru)",
    };
  }
  return { ok: true, path: normalized };
}

export function getSyncablePagePathFromNavHref(href: string | null): string | null {
  if (!href) return null;
  const trimmed = href.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("#") || trimmed.includes("?")) return null;

  const normalized = normalizePagePath(trimmed);
  if (normalized === "/") return "/";
  if (isReservedPagePath(normalized)) return null;
  if (!SLUG_PATH_REGEX.test(normalized)) return null;
  return normalized;
}
