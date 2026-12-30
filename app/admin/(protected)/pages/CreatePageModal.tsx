"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { createSitePage } from "@/lib/pages/actions";
import type { NavGroupOption } from "./NavFormModal";

const field =
  "w-full rounded-xl border border-[#e1e3ea] bg-white px-3.5 py-2.5 text-xs text-[#071437] outline-none transition-shadow placeholder:text-[#5f6b7d] focus:border-[#1b84ff] focus:ring-4 focus:ring-[#1b84ff]/10";
const labelCls = "mb-1.5 block text-xs font-semibold text-[#071437]";

function slugify(input: string): string {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug ? `/${slug}` : "";
}

export default function CreatePageModal({
  groups,
  onClose,
}: {
  groups: NavGroupOption[];
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [path, setPath] = useState("");
  const [pathTouched, setPathTouched] = useState(false);
  const [addToNavbar, setAddToNavbar] = useState(true);
  const [parentId, setParentId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pending, onClose]);

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (!pathTouched) {
      setPath(slugify(nextTitle));
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const fd = new FormData();
    fd.set("title", title);
    fd.set("path", path);
    if (addToNavbar) {
      fd.set("addToNavbar", "true");
      if (parentId) fd.set("parentId", parentId);
    }

    startTransition(async () => {
      const res = await createSitePage(fd);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onClose();
    });
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && !pending && onClose()}
    >
      <form
        onSubmit={onSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-page-modal-title"
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#e1e3ea] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.12)]"
      >
        <div className="border-b border-[#f1f1f4] px-6 py-4">
          <h2 id="create-page-modal-title" className="text-sm font-bold text-[#071437]">
            Tambah Halaman Baru
          </h2>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
          <div>
            <label htmlFor="page-title" className={labelCls}>
              Judul Halaman <span className="text-red-600">*</span>
            </label>
            <input
              id="page-title"
              name="title"
              required
              autoFocus
              maxLength={150}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Contoh: Promo 2026"
              className={field}
            />
          </div>

          <div>
            <label htmlFor="page-path" className={labelCls}>
              Path / URL <span className="text-red-600">*</span>
            </label>
            <input
              id="page-path"
              name="path"
              required
              maxLength={255}
              value={path}
              onChange={(e) => {
                setPathTouched(true);
                setPath(e.target.value);
              }}
              placeholder="/promo-2026"
              className={`${field} font-mono`}
            />
            <p className="mt-1 text-[11px] text-[#5f6b7d]">
              Gunakan huruf kecil, angka, dan tanda hubung (contoh: <code className="rounded bg-slate-100 px-1">/pucktest</code>).
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#071437]">
            <input
              type="checkbox"
              name="addToNavbar"
              checked={addToNavbar}
              onChange={(e) => setAddToNavbar(e.target.checked)}
              className="h-4 w-4 rounded border-[#e1e3ea] accent-[#056ee9]"
            />
            <span>Tambahkan juga ke Menu Navbar</span>
          </label>

          {addToNavbar && (
            <div>
              <label htmlFor="page-nav-parent" className={labelCls}>
                Posisi di Navbar (Opsional)
              </label>
              <select
                id="page-nav-parent"
                name="parentId"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className={field}
              >
                <option value="">Menu utama (tanpa induk)</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    Di dalam dropdown: {g.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[#f1f1f4] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="inline-flex h-9 items-center rounded-xl border border-[#e1e3ea] px-3.5 text-xs font-semibold text-[#4b5675] transition-colors hover:bg-[#f9f9fb] disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-9 items-center rounded-xl bg-[#056ee9] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0b63c9] disabled:opacity-50"
          >
            {pending ? "Menyimpan..." : "Buat Halaman"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
