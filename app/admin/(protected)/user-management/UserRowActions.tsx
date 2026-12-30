"use client";

import { useState, useTransition } from "react";
import { resetUserPassword, setUserActive } from "./actions";

export default function UserRowActions({
  id,
  name,
  isActive,
  isSelf,
}: {
  id: number;
  name: string;
  isActive: boolean;
  isSelf: boolean;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>) => {
    setError(null);
    start(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error);
    });
  };

  const onReset = () => {
    if (!confirm(`Reset password ${name} ke password bawaan? Sesi aktif akun ini akan diakhiri.`)) return;
    run(() => resetUserPassword(id));
  };

  const onToggle = () => {
    const next = !isActive;
    const msg = next
      ? `Aktifkan kembali akun ${name}?`
      : `Nonaktifkan akun ${name}? Akun tidak bisa login dan sesinya akan diakhiri.`;
    if (!confirm(msg)) return;
    run(() => setUserActive(id, next));
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        <button
          type="button"
          onClick={onReset}
          disabled={pending || isSelf}
          title={isSelf ? "Gunakan menu Ubah Password untuk akun sendiri" : undefined}
          className="inline-flex h-7 items-center rounded-lg border border-[#e1e3ea] px-2.5 text-[11px] font-semibold text-[#4b5675] transition-colors hover:border-[#1b84ff] hover:bg-blue-50 hover:text-[#1b84ff] disabled:cursor-not-allowed disabled:border-[#f1f1f4] disabled:bg-transparent disabled:text-[#5f6b7d]"
        >
          Reset Password
        </button>
        <button
          type="button"
          onClick={onToggle}
          disabled={pending || (isSelf && isActive)}
          title={isSelf && isActive ? "Tidak bisa menonaktifkan akun sendiri" : undefined}
          className={
            isActive
              ? "inline-flex h-7 items-center rounded-lg border border-[#e1e3ea] px-2.5 text-[11px] font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-[#f1f1f4] disabled:bg-transparent disabled:text-[#5f6b7d]"
              : "inline-flex h-7 items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
          }
        >
          {isActive ? "Nonaktifkan" : "Aktifkan"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
