// src/app/login/login-form.tsx
"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, undefined);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state?.error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50/80 p-3.5 text-xs font-medium text-red-700"
        >
          <svg
            className="h-4 w-4 shrink-0 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <span>{state.error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="login-nik"
          className="mb-1.5 block text-xs font-semibold text-[#071437]"
        >
          Nomor Induk Karyawan (NIK)
        </label>
        <div className="relative">
          <input
            id="login-nik"
            name="nik"
            aria-label="NIK"
            inputMode="numeric"
            autoComplete="username"
            maxLength={8}
            pattern="\d{8}"
            required
            placeholder="Masukkan NIK anda"
            className="w-full rounded-xl border border-[#e1e3ea] bg-white px-3.5 py-2.5 text-xs text-[#071437] transition-all placeholder:text-[#5f6b7d] focus:border-[#1b84ff] focus:ring-4 focus:ring-[#1b84ff]/10 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold text-[#071437]"
          >
            Password
          </label>
        </div>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            aria-label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            maxLength={128}
            required
            placeholder="Masukkan password Anda"
            className="w-full rounded-xl border border-[#e1e3ea] bg-white px-3.5 py-2.5 pr-10 text-xs text-[#071437] transition-all placeholder:text-[#5f6b7d] focus:border-[#1b84ff] focus:ring-4 focus:ring-[#1b84ff]/10 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#5f6b7d] hover:text-[#4b5675]"
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
          >
            {showPassword ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#056ee9] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#056ee9] focus:ring-4 focus:ring-[#1b84ff]/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <span className="flex items-center gap-2">
            <svg
              className="h-3.5 w-3.5 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
            Memproses...
          </span>
        ) : (
          "Masuk"
        )}
      </button>
    </form>
  );
}