export const MAX_PUCK_DATA_BYTES = 1024 * 1024; // 1 MB

export function isSafePageHref(raw: string): boolean {
  const href = raw.trim();
  if (!href) return false;

  if (href.startsWith("/")) {
    return !href.startsWith("//");
  }
  if (href.startsWith("#")) {
    return href.length > 1;
  }
  if (href.startsWith("https://")) {
    try {
      const url = new URL(href);
      return url.protocol === "https:" && Boolean(url.hostname);
    } catch {
      return false;
    }
  }
  if (href.startsWith("mailto:")) {
    return href.length > "mailto:".length && !/\s/.test(href);
  }
  if (href.startsWith("tel:")) {
    return href.length > "tel:".length && !/\s/.test(href);
  }
  return false;
}

export function isSafeImageSrc(raw: string): boolean {
  const src = raw.trim();
  if (!src) return false;
  if (src.startsWith("/")) return !src.startsWith("//");
  if (src.startsWith("https://")) {
    try {
      const url = new URL(src);
      return url.protocol === "https:" && Boolean(url.hostname);
    } catch {
      return false;
    }
  }
  return false;
}

function validateHrefFieldsInTree(node: unknown): string | null {
  if (!node || typeof node !== "object") return null;

  if (Array.isArray(node)) {
    for (const item of node) {
      const err = validateHrefFieldsInTree(item);
      if (err) return err;
    }
    return null;
  }

  const record = node as Record<string, unknown>;
  for (const [key, value] of Object.entries(record)) {
    if (
      (key === "href" ||
        key === "buttonHref" ||
        key === "secondaryButtonHref") &&
      typeof value === "string"
    ) {
      const trimmed = value.trim();
      if (trimmed !== "" && !isSafePageHref(trimmed)) {
        return `URL tidak valid ("${trimmed}"). Gunakan awalan /, #, https://, mailto:, atau tel:`;
      }
    } else if (value && typeof value === "object") {
      const err = validateHrefFieldsInTree(value);
      if (err) return err;
    }
  }

  return null;
}

export function validatePuckDataPayload(
  data: unknown,
): { ok: true; serialized: Record<string, unknown> } | { ok: false; error: string } {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { ok: false, error: "Format data halaman tidak valid" };
  }

  const obj = data as Record<string, unknown>;
  if (!Array.isArray(obj.content)) {
    return { ok: false, error: "Data halaman harus memiliki array content" };
  }
  if (!obj.root || typeof obj.root !== "object" || Array.isArray(obj.root)) {
    return { ok: false, error: "Data halaman harus memiliki objek root" };
  }

  let jsonString: string;
  try {
    jsonString = JSON.stringify(data);
  } catch {
    return { ok: false, error: "Data halaman tidak dapat diserialisasi" };
  }

  if (Buffer.byteLength(jsonString, "utf8") > MAX_PUCK_DATA_BYTES) {
    return { ok: false, error: "Ukuran data halaman melebihi batas maksimal 1 MB" };
  }

  const hrefError = validateHrefFieldsInTree(obj.content);
  if (hrefError) {
    return { ok: false, error: hrefError };
  }

  return { ok: true, serialized: JSON.parse(jsonString) as Record<string, unknown> };
}
