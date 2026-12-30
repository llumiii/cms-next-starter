import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/dal";
import LoginForm from "./login-form";

async function RedirectIfLoggedIn() {
  if (await getCurrentUser()) redirect("/admin/dashboard");
  return null;
}

async function CurrentYear() {
  await io();
  return <>{new Date().getFullYear()}</>;
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-dvh flex-col justify-between bg-[#f4f6fa] text-[#071437]">
      <Suspense fallback={null}>
        <RedirectIfLoggedIn />
      </Suspense>

      {/* Background subtle Metronic ambient shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-100/60 blur-3xl" />
      </div>

      {/* Header bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/media/logo/sitcomicon-sq.png"
            alt="Sitcomasia Logo"
            width={34}
            height={34}
            className="h-8 w-8 object-contain"
          />
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0b63c9]">
              Sitcomasia
            </span>
            <span className="text-sm font-semibold text-[#071437]">
              CMS Portal
            </span>
          </div>
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4b5675] transition-colors hover:text-[#1b84ff]"
        >
          &larr; Ke Beranda
        </Link>
      </header>

      {/* Main card */}
      <main className="relative z-10 flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-[440px] rounded-2xl border border-slate-200/80 bg-white p-8 shadow-[0_10px_30px_rgba(0,0,0,0.04)] sm:p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1b84ff]">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#071437] sm:text-2xl">
              Masuk ke CMS
            </h1>
            <p className="mt-2 text-xs text-[#5f6b7d]">
              Gunakan NIK dan password akun pengelola Anda
            </p>
          </div>

          <LoginForm />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-5 text-center text-xs text-[#5f6b7d]">
        &copy; <Suspense fallback={null}><CurrentYear /></Suspense> SITCOMASIA GROUP. All rights reserved.
      </footer>
    </div>
  );
}