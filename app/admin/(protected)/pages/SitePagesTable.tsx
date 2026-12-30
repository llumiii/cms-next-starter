"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ExternalLink, FileCode2, Pencil, Plus, Trash2 } from "lucide-react";
import type { AdminSiteLayoutRow } from "@/lib/layouts/admin-queries";
import { setPageLayout } from "@/lib/layouts/actions";
import type { AdminSitePageRow } from "@/lib/pages/admin-queries";
import { deleteSitePage, setPageMode } from "@/lib/pages/actions";
import { BUILTIN_PAGE_PATHS } from "@/lib/pages/constants";
import type { NavGroupOption } from "./NavFormModal";
import CreatePageModal from "./CreatePageModal";

const formatDateTime = (iso: string | null) => {
  if (!iso) return "Belum pernah";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
};

export default function SitePagesTable({
  pages,
  layouts,
  navGroups,
}: {
  pages: AdminSitePageRow[];
  layouts: AdminSiteLayoutRow[];
  navGroups: NavGroupOption[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  const defaultLayout = layouts.find((l) => l.isDefault);

  function handleLayoutChange(id: number, value: string) {
    const nextLayoutId = value ? Number(value) : null;
    setError(null);
    setPendingId(id);
    startTransition(async () => {
      const res = await setPageLayout(id, nextLayoutId);
      setPendingId(null);
      if (!res.ok) {
        setError(res.error);
      }
    });
  }

  function handleModeChange(id: number, nextMode: "default" | "custom") {
    setError(null);
    setPendingId(id);
    startTransition(async () => {
      const res = await setPageMode(id, nextMode);
      setPendingId(null);
      if (!res.ok) {
        setError(res.error);
      }
    });
  }

  function handleDelete(id: number, title: string) {
    if (!window.confirm(`Hapus halaman "${title}"?`)) return;
    setError(null);
    setPendingId(id);
    startTransition(async () => {
      const res = await deleteSitePage(id);
      setPendingId(null);
      if (!res.ok) {
        setError(res.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#071437] sm:text-2xl">
            Halaman Website
          </h1>
          <p className="mt-1 text-xs text-[#5f6b7d]">
            Edit konten halaman dengan editor visual, buat halaman baru, atau pilih mode Default / Custom.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#056ee9] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0b63c9]"
        >
          <Plus size={14} />
          Tambah Halaman
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-[11px] font-semibold underline hover:text-red-900"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#e1e3ea] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.02)]">
        <div className="flex items-center justify-between border-b border-[#f1f1f4] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1b84ff]">
              <FileCode2 size={17} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#071437]">Daftar Halaman</h2>
              <p className="text-[11px] text-[#5f6b7d]">
                Halaman baru memakai tampilan polos bawaan sampai dipublikasikan dan diubah ke mode Custom.
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-[#5f6b7d]">
            {pages.length} halaman
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-[#e1e3ea] bg-[#f9f9fb] text-[#5f6b7d]">
              <tr>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">
                  Judul
                </th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">
                  Path
                </th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">
                  Mode Tampilan
                </th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">
                  Layout
                </th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">
                  Terakhir Publish
                </th>
                <th scope="col" className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f1f4] text-[#071437]">
              {pages.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#5f6b7d]">
                    Belum ada halaman terdaftar.
                  </td>
                </tr>
              )}
              {pages.map((p) => {
                const isRowPending = pending && pendingId === p.id;
                const isBuiltin = BUILTIN_PAGE_PATHS.has(p.path);
                return (
                  <tr key={p.id} className="align-middle transition-colors hover:bg-[#f9f9fb]">
                    <td className="px-5 py-3.5 font-semibold text-[#071437]">
                      <div className="flex items-center gap-2">
                        <span>{p.title}</span>
                        {!isBuiltin && (
                          <span className="inline-flex items-center rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#0b63c9] ring-1 ring-blue-200/60">
                            Baru
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-[#4b5675]">
                      {p.path}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="inline-flex rounded-lg border border-[#e1e3ea] bg-[#f9f9fb] p-0.5">
                        <button
                          type="button"
                          disabled={isRowPending || p.mode === "default"}
                          onClick={() => handleModeChange(p.id, "default")}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            p.mode === "default"
                              ? "bg-white text-[#071437] shadow-xs"
                              : "text-[#5f6b7d] hover:text-[#071437]"
                          } disabled:cursor-default`}
                        >
                          Default
                        </button>
                        <button
                          type="button"
                          disabled={isRowPending || p.mode === "custom"}
                          onClick={() => handleModeChange(p.id, "custom")}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            p.mode === "custom"
                              ? "bg-[#056ee9] text-white shadow-xs"
                              : "text-[#5f6b7d] hover:text-[#071437]"
                          } disabled:cursor-default`}
                        >
                          Custom
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        aria-label={`Pilih layout untuk ${p.title}`}
                        disabled={isRowPending}
                        value={p.layoutId ? String(p.layoutId) : ""}
                        onChange={(e) => handleLayoutChange(p.id, e.target.value)}
                        className="h-7 max-w-[180px] rounded-lg border border-[#e1e3ea] bg-white px-2 text-[11px] font-medium text-[#071437] outline-none transition-colors hover:border-[#1b84ff] focus:border-[#1b84ff] disabled:opacity-50"
                      >
                        <option value="">
                          Default{defaultLayout ? ` (${defaultLayout.name})` : ""}
                        </option>
                        {layouts.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[#5f6b7d]">
                      {formatDateTime(p.publishedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/page/edit/${p.id}`}
                          className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#056ee9] px-2.5 text-[11px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0b63c9]"
                        >
                          <Pencil size={11} />
                          Edit
                        </Link>
                        <a
                          href={p.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#e1e3ea] bg-white px-2.5 text-[11px] font-semibold text-[#4b5675] transition-colors hover:border-[#1b84ff] hover:bg-blue-50 hover:text-[#1b84ff]"
                        >
                          Lihat
                          <ExternalLink size={11} />
                        </a>
                        {!isBuiltin && (
                          <button
                            type="button"
                            disabled={isRowPending}
                            onClick={() => handleDelete(p.id, p.title)}
                            aria-label={`Hapus halaman ${p.title}`}
                            title="Hapus halaman"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e1e3ea] bg-white text-[#5f6b7d] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <CreatePageModal
          groups={navGroups}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
