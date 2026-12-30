"use client";

import { useRef, useState, useTransition } from "react";
import { Globe, ImageUp, Trash2, CheckCircle2, AlertCircle, Loader2, Save } from "lucide-react";
import { updateSiteSettings, uploadFavicon } from "@/lib/settings/actions";
import type { SiteSettings } from "@/lib/settings/queries";
import { isSafeImageSrc } from "@/lib/puck/validation";

export default function SiteSettingsForm({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const [defaultPageTitle, setDefaultPageTitle] = useState(
    initialSettings.defaultPageTitle,
  );
  const [faviconUrl, setFaviconUrl] = useState(
    initialSettings.faviconUrl ?? "",
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [uploading, startUpload] = useTransition();
  const [saving, startSave] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewTitle = defaultPageTitle.trim() || "CMS Starter";
  const previewFavicon =
    faviconUrl && isSafeImageSrc(faviconUrl) ? faviconUrl : null;

  function handleFaviconChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setSaveMessage(null);

    const fd = new FormData();
    fd.set("file", file);

    startUpload(async () => {
      const res = await uploadFavicon(fd);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (!res.ok) {
        setUploadError(res.error);
        return;
      }
      setFaviconUrl(res.url);
    });
  }

  function handleRemoveFavicon() {
    setFaviconUrl("");
    setUploadError(null);
    setSaveMessage(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaveMessage(null);

    const fd = new FormData();
    fd.set("defaultPageTitle", defaultPageTitle);
    fd.set("faviconUrl", faviconUrl);

    startSave(async () => {
      const res = await updateSiteSettings(fd);
      if (!res.ok) {
        setSaveMessage({ type: "error", text: res.error });
        return;
      }
      setSaveMessage({
        type: "success",
        text: "Pengaturan website berhasil disimpan.",
      });
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
      {/* Main Form Card */}
      <div className="flex flex-col gap-6 rounded-2xl border border-[#e1e3ea] bg-white p-5 shadow-[0_2px_6px_rgba(0,0,0,0.02)] sm:p-6 lg:col-span-2">
        <div className="border-b border-[#f1f1f4] pb-4">
          <h2 className="text-sm font-bold text-[#071437]">
            Identitas Website
          </h2>
          <p className="mt-1 text-xs text-[#5f6b7d]">
            Saat halaman dibuka, judul tab browser akan mengikuti format{" "}
            <span className="font-semibold text-[#071437]">
              {"{Nama Halaman} - {Default Page Title}"}
            </span>
            .
          </p>
        </div>

        {/* Default Page Title */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="defaultPageTitle"
            className="text-xs font-semibold text-[#071437]"
          >
            Default Page Title
          </label>
          <input
            id="defaultPageTitle"
            name="defaultPageTitle"
            type="text"
            required
            maxLength={150}
            value={defaultPageTitle}
            onChange={(e) => {
              setDefaultPageTitle(e.target.value);
              setSaveMessage(null);
            }}
            placeholder="Contoh: CMS Starter"
            className="w-full rounded-xl border border-[#e1e3ea] bg-white px-3.5 py-2.5 text-sm text-[#071437] outline-none transition-colors placeholder:text-[#99a1b7] focus:border-[#1b84ff] focus:ring-2 focus:ring-blue-100"
          />
          <p className="text-[11px] text-[#5f6b7d]">
            Maksimal 150 karakter. Digunakan sebagai akhiran judul di setiap halaman dan sebagai judul default jika halaman tidak memiliki nama khusus.
          </p>
        </div>

        {/* Favicon Upload */}
        <div className="flex flex-col gap-3">
          <div>
            <span className="text-xs font-semibold text-[#071437]">Favicon</span>
            <p className="mt-0.5 text-[11px] text-[#5f6b7d]">
              Ikon kecil di tab browser. Format yang didukung: ICO, PNG, SVG, JPG, WEBP (maksimal 2 MB).
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-dashed border-[#c4cada] bg-[#f9f9fb]">
              {previewFavicon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewFavicon}
                  alt="Preview favicon"
                  className="h-12 w-12 object-contain"
                />
              ) : (
                <Globe size={28} className="text-[#99a1b7]" />
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".ico,image/x-icon,image/vnd.microsoft.icon,image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleFaviconChange}
                  disabled={uploading || saving}
                  className="sr-only"
                  id="faviconFile"
                />
                <label
                  htmlFor="faviconFile"
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#e1e3ea] bg-white px-3.5 py-2 text-xs font-semibold text-[#071437] shadow-xs transition-colors hover:border-[#1b84ff] hover:bg-blue-50/40 hover:text-[#0b63c9] ${
                    uploading || saving ? "pointer-events-none opacity-60" : ""
                  }`}
                >
                  {uploading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <ImageUp size={14} />
                  )}
                  <span>{uploading ? "Mengunggah..." : "Unggah Favicon"}</span>
                </label>

                {previewFavicon && (
                  <button
                    type="button"
                    onClick={handleRemoveFavicon}
                    disabled={uploading || saving}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-60"
                  >
                    <Trash2 size={13} />
                    <span>Hapus</span>
                  </button>
                )}
              </div>

              {previewFavicon && (
                <p className="truncate font-mono text-[11px] text-[#5f6b7d]">
                  {previewFavicon}
                </p>
              )}

              {uploadError && (
                <p
                  role="alert"
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-red-600"
                >
                  <AlertCircle size={13} />
                  <span>{uploadError}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Save Message */}
        {saveMessage && (
          <div
            role={saveMessage.type === "error" ? "alert" : "status"}
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              saveMessage.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-600"
            }`}
          >
            {saveMessage.type === "success" ? (
              <CheckCircle2 size={15} className="shrink-0" />
            ) : (
              <AlertCircle size={15} className="shrink-0" />
            )}
            <span>{saveMessage.text}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end border-t border-[#f1f1f4] pt-4">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#056ee9] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#045bc2] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            <span>{saving ? "Menyimpan..." : "Simpan Pengaturan"}</span>
          </button>
        </div>
      </div>

      {/* Live Preview Card */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#e1e3ea] bg-white p-5 shadow-[0_2px_6px_rgba(0,0,0,0.02)] sm:p-6">
        <div className="border-b border-[#f1f1f4] pb-3">
          <h2 className="text-sm font-bold text-[#071437]">
            Preview Tab Browser
          </h2>
          <p className="mt-1 text-[11px] text-[#5f6b7d]">
            Contoh tampilan judul dan ikon saat pengunjung membuka halaman.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {[
            { label: "Halaman Home", title: `Home - ${previewTitle}` },
            { label: "Halaman Dinamis", title: `Tentang Kami - ${previewTitle}` },
            { label: "Default", title: previewTitle },
          ].map((item) => (
            <div key={item.label} className="flex flex-col gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5f6b7d]">
                {item.label}
              </span>
              <div className="flex items-center gap-2 rounded-t-xl border border-[#e1e3ea] bg-[#f4f6fa] px-2.5 pt-2">
                <div className="flex max-w-full items-center gap-2 rounded-t-lg border border-b-0 border-[#e1e3ea] bg-white px-3 py-1.5 shadow-xs">
                  {previewFavicon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewFavicon}
                      alt=""
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                  ) : (
                    <Globe size={14} className="shrink-0 text-[#5f6b7d]" />
                  )}
                  <span className="truncate text-xs font-medium text-[#071437]">
                    {item.title}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
