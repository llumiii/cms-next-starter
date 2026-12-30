"use client";

import { isSafePageHref } from "./validation";

export default function HrefField({
  value,
  onChange,
  label,
  placeholder = "/about-us atau https://...",
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}) {
  const trimmed = (value ?? "").trim();
  const invalid = trimmed !== "" && !isSafePageHref(trimmed);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && (
        <span style={{ fontSize: 13, fontWeight: 600, color: "#18181b" }}>
          {label}
        </span>
      )}
      <input
        type="text"
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%",
          padding: "8px 10px",
          fontSize: 13,
          borderRadius: 4,
          border: `1px solid ${invalid ? "#dc2626" : "#d4d4d8"}`,
          background: "#fff",
          color: "#18181b",
        }}
      />
      {invalid && (
        <span role="alert" style={{ fontSize: 11, color: "#dc2626" }}>
          URL harus diawali /, #, https://, mailto:, atau tel:
        </span>
      )}
    </div>
  );
}
