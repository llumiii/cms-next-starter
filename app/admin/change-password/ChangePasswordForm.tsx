"use client";

import { useActionState } from "react";
import { changePassword } from "./actions";

const field =
  "w-full rounded-xl border border-[#e1e3ea] bg-white px-3.5 py-2.5 text-xs text-[#071437] outline-none placeholder:text-[#5f6b7d] transition-shadow focus:border-[#1b84ff] focus:ring-4 focus:ring-[#1b84ff]/10";
const labelCls = "mb-1.5 block text-xs font-semibold text-[#071437]";

export default function ChangePasswordForm({ forced }: { forced: boolean }) {
  const [state, formAction, pending] = useActionState(changePassword, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {forced && (
        <p className="rounded-xl border border-amber-200/70 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          Akun Anda masih memakai password bawaan. Ganti password terlebih dahulu sebelum
          menggunakan CMS.
        </p>
      )}

      <div>
        <label htmlFor="currentPassword" className={labelCls}>
          Password saat ini <span className="text-red-600">*</span>
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          required
          maxLength={128}
          autoComplete="current-password"
          className={field}
        />
      </div>

      <div>
        <label htmlFor="newPassword" className={labelCls}>
          Password baru <span className="text-red-600">*</span>
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          required
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          className={field}
        />
        <p className="mt-1 text-[11px] text-[#5f6b7d]">Minimal 8 karakter.</p>
      </div>

      <div>
        <label htmlFor="confirmPassword" className={labelCls}>
          Konfirmasi password baru <span className="text-red-600">*</span>
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          className={field}
        />
      </div>

      {state?.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 items-center justify-center rounded-xl bg-[#056ee9] px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#056ee9] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Menyimpan..." : "Simpan password baru"}
      </button>
    </form>
  );
}
