"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { LayoutTemplate, Pencil, Plus, Star, Trash2 } from "lucide-react";
import type { AdminSiteLayoutRow } from "@/lib/layouts/admin-queries";
import { deleteLayout, setDefaultLayout } from "@/lib/layouts/actions";
import CreateLayoutModal from "./CreateLayoutModal";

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

export default function SiteLayoutsTable({
  layouts,
}: {
  layouts: AdminSiteLayoutRow[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSetDefault(id: number) {
    setError(null);
    setPendingId(id);
    startTransition(async () => {
      const res = await setDefaultLayout(id);
      setPendingId(null);
      if (!res.ok) {
        setError(res.error);
      }
    });
  }

  function handleDelete(id: number, name: string) {
    if (!window.confirm(`Hapus layout "${name}"? Halaman yang memakai layout ini akan kembali ke layout default.`)) {
      return;
    }
    setError(null);
    setPendingId(id);
    startTransition(async () => {
      const res = await deleteLayout(id);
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
            Layout Halaman
          </h1>
          <p className="mt-1 text-xs text-[#5f6b7d]">
            Atur susunan Navbar, posisi Konten Halaman, Footer, dan blok global lain yang dapat dipakai ulang di halaman website.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#056ee9] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0b63c9]"
        >
          <Plus size={14} />
          Tambah Layout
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
              <LayoutTemplate size={17} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#071437]">Daftar Layout</h2>
              <p className="text-[11px] text-[#5f6b7d]">
                Pastikan setiap layout memiliki blok &ldquo;Konten Halaman&rdquo; agar isi halaman tampil di dalamnya.
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-[#5f6b7d]">
            {layouts.length} layout
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-[#e1e3ea] bg-[#f9f9fb] text-[#5f6b7d]">
              <tr>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">
                  Nama
                </th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">
                  Slug
                </th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">
                  Status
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
              {layouts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-[#5f6b7d]">
                    Belum ada layout terdaftar. Klik &ldquo;Tambah Layout&rdquo; untuk membuat yang pertama.
                  </td>
                </tr>
              )}
              {layouts.map((layout) => {
                const isRowPending = pending && pendingId === layout.id;
                return (
                  <tr key={layout.id} className="align-middle transition-colors hover:bg-[#f9f9fb]">
                    <td className="px-5 py-3.5 font-semibold text-[#071437]">
                      <div className="flex items-center gap-2">
                        <span>{layout.name}</span>
                        {!layout.hasPublishedData && (
                          <span className="inline-flex items-center rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200/60">
                            Draft
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-[#4b5675]">
                      {layout.slug}
                    </td>
                    <td className="px-5 py-3.5">
                      {layout.isDefault ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/60">
                          <Star size={11} className="fill-emerald-600 text-emerald-600" />
                          Default
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={isRowPending}
                          onClick={() => handleSetDefault(layout.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#e1e3ea] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#4b5675] transition-colors hover:border-[#1b84ff] hover:bg-blue-50 hover:text-[#1b84ff] disabled:opacity-50"
                        >
                          <Star size={11} />
                          Jadikan Default
                        </button>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[#5f6b7d]">
                      {formatDateTime(layout.publishedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/page/layout/edit/${layout.id}`}
                          className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#056ee9] px-2.5 text-[11px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0b63c9]"
                        >
                          <Pencil size={11} />
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={isRowPending || layout.isDefault}
                          onClick={() => handleDelete(layout.id, layout.name)}
                          aria-label={`Hapus layout ${layout.name}`}
                          title={
                            layout.isDefault
                              ? "Layout default tidak dapat dihapus"
                              : "Hapus layout"
                          }
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e1e3ea] bg-white text-[#5f6b7d] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 size={12} />
                        </button>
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
        <CreateLayoutModal onClose={() => setModalOpen(false)} />
      )}
    </div>
  );
}
