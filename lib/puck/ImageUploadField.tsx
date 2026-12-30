"use client";

import { useRef, useState, useTransition } from "react";
import { uploadPageImage } from "@/lib/pages/actions";
import { isSafeImageSrc } from "./validation";

export default function ImageUploadField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    const fd = new FormData();
    fd.set("file", file);

    startTransition(async () => {
      const res = await uploadPageImage(fd);
      if (inputRef.current) inputRef.current.value = "";
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onChange(res.url);
    });
  }

  const previewSrc = value && isSafeImageSrc(value) ? value : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {label && (
        <span style={{ fontSize: 13, fontWeight: 600, color: "#18181b" }}>
          {label}
        </span>
      )}

      {previewSrc ? (
        <div
          style={{
            position: "relative",
            borderRadius: 6,
            overflow: "hidden",
            border: "1px solid #d4d4d8",
            background: "#f4f4f5",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewSrc}
            alt="Preview"
            style={{
              width: "100%",
              height: 120,
              objectFit: "cover",
              display: "block",
            }}
          />
          <button
            type="button"
            disabled={pending}
            onClick={() => onChange("")}
            style={{
              position: "absolute",
              top: 6,
              right: 6,
              padding: "2px 8px",
              fontSize: 11,
              fontWeight: 600,
              color: "#fff",
              background: "rgba(0,0,0,0.65)",
              border: "none",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            Hapus
          </button>
        </div>
      ) : (
        <div
          style={{
            borderRadius: 6,
            border: "1px dashed #d4d4d8",
            background: "#fafafa",
            padding: "14px 10px",
            textAlign: "center",
            fontSize: 12,
            color: "#71717a",
          }}
        >
          Belum ada gambar
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          disabled={pending}
          onChange={handleFileChange}
          style={{ fontSize: 12, width: "100%" }}
        />
      </div>

      {pending && (
        <span style={{ fontSize: 11, color: "#145daa", fontWeight: 500 }}>
          Mengunggah gambar...
        </span>
      )}

      {error && (
        <span role="alert" style={{ fontSize: 11, color: "#dc2626", fontWeight: 500 }}>
          {error}
        </span>
      )}
    </div>
  );
}
