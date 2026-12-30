"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { createLayout } from "@/lib/layouts/actions";

const field =
  "w-full rounded-xl border border-[#e1e3ea] bg-white px-3.5 py-2.5 text-xs text-[#071437] outline-none transition-shadow placeholder:text-[#5f6b7d] focus:border-[#1b84ff] focus:ring-4 focus:ring-[#1b84ff]/10";
const labelCls = "mb-1.5 block text-xs font-semibold text-[#071437]";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function CreateLayoutModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pending, onClose]);

  function handleNameChange(nextName: string) {
    setName(nextName);
    if (!slugTouched) {
      setSlug(slugify(nextName));
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const fd = new FormData();
    fd.set("name", name);
    fd.set("slug", slug);

    startTransition(async () => {
      const res = await createLayout(fd);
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
        aria-labelledby="create-layout-modal-title"
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#e1e3ea] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.12)]"
      >
        <div className="border-b border-[#f1f1f4] px-6 py-4">
          <h2 id="create-layout-modal-title" className="text-sm font-bold text-[#071437]">
            Tambah Layout Baru
          </h2>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
          <div>
            <label htmlFor="layout-name" className={labelCls}>
              Nama Layout <span className="text-red-600">*</span>
            </label>
            <input
              id="layout-name"
              name="name"
              required
              autoFocus
              maxLength={150}
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Contoh: Landing Page Tanpa Footer"
              className={field}
            />
          </div>

          <div>
            <label htmlFor="layout-slug" className={labelCls}>
              Slug <span className="font-normal text-[#5f6b7d]">(Opsional)</span>
            </label>
            <input
              id="layout-slug"
              name="slug"
              maxLength={150}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="landing-page-tanpa-footer"
              className={`${field} font-mono`}
            />
            <p className="mt-1 text-[11px] text-[#5f6b7d]">
              Dibuat otomatis dari nama jika dikosongkan. Layout baru diawali dengan Navbar, Konten Halaman, dan Footer.
            </p>
          </div>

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
            {pending ? "Menyimpan..." : "Buat Layout"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
