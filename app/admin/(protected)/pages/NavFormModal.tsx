"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { createNavItem, updateNavItem } from "./actions";

export type EditableNavItem = {
  id: number;
  label: string;
  href: string | null;
  parentId: number | null;
  openInNewTab: boolean;
  isVisible: boolean;
  hasChildren?: boolean;
};

export type NavGroupOption = {
  id: number;
  label: string;
};

const field =
  "w-full rounded-xl border border-[#e1e3ea] bg-white px-3.5 py-2.5 text-xs text-[#071437] outline-none transition-shadow placeholder:text-[#5f6b7d] focus:border-[#1b84ff] focus:ring-4 focus:ring-[#1b84ff]/10 disabled:bg-slate-50 disabled:text-[#5f6b7d]";
const labelCls = "mb-1.5 block text-xs font-semibold text-[#071437]";

export default function NavFormModal({
  item,
  groups,
  onClose,
}: {
  item: EditableNavItem | null;
  groups: NavGroupOption[];
  onClose: () => void;
}) {
  const editing = Boolean(item);
  const initialType: "link" | "dropdown" = item && item.href === null ? "dropdown" : "link";

  const [type, setType] = useState<"link" | "dropdown">(initialType);
  const [label, setLabel] = useState(item?.label ?? "");
  const [href, setHref] = useState(item?.href ?? "");
  const [parentId, setParentId] = useState(item?.parentId ? String(item.parentId) : "");
  const [openInNewTab, setOpenInNewTab] = useState(item?.openInNewTab ?? false);
  const [isVisible, setIsVisible] = useState(item?.isVisible ?? true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pending, onClose]);

  const hasChildren = Boolean(item?.hasChildren);
  const availableGroups = groups.filter((g) => g.id !== item?.id);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const fd = new FormData();
    if (item) fd.set("id", String(item.id));
    fd.set("label", label);
    fd.set("type", type);
    if (type === "link") {
      fd.set("href", href);
      fd.set("parentId", parentId);
      if (openInNewTab) fd.set("openInNewTab", "true");
    }
    if (isVisible) fd.set("isVisible", "true");

    startTransition(async () => {
      const res = editing ? await updateNavItem(fd) : await createNavItem(fd);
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
        aria-labelledby="nav-modal-title"
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#e1e3ea] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.12)]"
      >
        <div className="border-b border-[#f1f1f4] px-6 py-4">
          <h2 id="nav-modal-title" className="text-sm font-bold text-[#071437]">
            {editing ? "Edit Menu Navigasi" : "Tambah Menu Navigasi"}
          </h2>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
          <div>
            <label htmlFor="nav-label" className={labelCls}>
              Label <span className="text-red-600">*</span>
            </label>
            <input
              id="nav-label"
              name="label"
              required
              autoFocus
              maxLength={100}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Contoh: Tentang Kami"
              className={field}
            />
          </div>

          <div>
            <span className={labelCls}>Tipe Menu</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={hasChildren}
                onClick={() => setType("link")}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  type === "link"
                    ? "border-[#1b84ff] bg-blue-50 text-[#0b63c9]"
                    : "border-[#e1e3ea] bg-white text-[#4b5675] hover:bg-[#f9f9fb]"
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                Link
              </button>
              <button
                type="button"
                onClick={() => {
                  setType("dropdown");
                  setHref("");
                  setParentId("");
                  setOpenInNewTab(false);
                }}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  type === "dropdown"
                    ? "border-[#1b84ff] bg-blue-50 text-[#0b63c9]"
                    : "border-[#e1e3ea] bg-white text-[#4b5675] hover:bg-[#f9f9fb]"
                }`}
              >
                Dropdown (Grup)
              </button>
            </div>
            {hasChildren && (
              <p className="mt-1.5 text-[11px] text-[#5f6b7d]">
                Grup yang masih memiliki submenu tidak bisa diubah menjadi Link.
              </p>
            )}
          </div>

          {type === "link" && (
            <>
              <div>
                <label htmlFor="nav-href" className={labelCls}>
                  URL Tujuan <span className="text-red-600">*</span>
                </label>
                <input
                  id="nav-href"
                  name="href"
                  required
                  maxLength={512}
                  value={href}
                  onChange={(e) => setHref(e.target.value)}
                  placeholder="/about-us atau https://mitracare.com"
                  className={field}
                />
                <p className="mt-1 text-[11px] text-[#5f6b7d]">
                  Gunakan awalan <code className="rounded bg-slate-100 px-1">/</code> untuk halaman internal atau{" "}
                  <code className="rounded bg-slate-100 px-1">https://</code> untuk tautan eksternal.
                </p>
              </div>

              <div>
                <label htmlFor="nav-parent" className={labelCls}>
                  Induk Dropdown (Opsional)
                </label>
                <select
                  id="nav-parent"
                  name="parentId"
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  className={field}
                >
                  <option value="">Menu utama (tanpa induk)</option>
                  {availableGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#071437]">
                <input
                  type="checkbox"
                  name="openInNewTab"
                  checked={openInNewTab}
                  onChange={(e) => setOpenInNewTab(e.target.checked)}
                  className="h-4 w-4 rounded border-[#e1e3ea] accent-[#056ee9]"
                />
                <span>Buka di tab baru</span>
              </label>
            </>
          )}

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#071437]">
            <input
              type="checkbox"
              name="isVisible"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 rounded border-[#e1e3ea] accent-[#056ee9]"
            />
            <span>Tampilkan di navbar</span>
          </label>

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
            {pending ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
