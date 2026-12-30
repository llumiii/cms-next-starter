import { Suspense } from "react";
import { requireUser } from "@/lib/auth/dal";
import { logout } from "../login/actions";
import ChangePasswordForm from "./ChangePasswordForm";
import { Lock, LogOut } from "lucide-react";

async function ChangePasswordPage() {
  const user = await requireUser();

  return (
    <div className="relative flex min-h-screen items-start justify-center overflow-hidden bg-[#f4f6fa] p-4 sm:items-center sm:p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-[#1b84ff]/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl"
      />

      <div className="relative w-full max-w-md rounded-2xl border border-[#e1e3ea] bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.04)] sm:p-8">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1b84ff]">
          <Lock size={20} />
        </div>

        <h1 className="text-xl font-bold tracking-tight text-[#071437]">Ubah Password</h1>
        <p className="mt-1 mb-6 text-xs text-[#5f6b7d]">
          {user.name} &middot; <span className="font-mono">{user.nik}</span>
        </p>

        <ChangePasswordForm forced={!user.passwordChanged} />

        <form action={logout} className="mt-6 border-t border-[#f1f1f4] pt-4">
          <button
            type="submit"
            className="inline-flex h-8 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-[#4b5675] transition-colors hover:bg-[#f9f9fb] hover:text-[#071437]"
          >
            <LogOut size={14} />
            Keluar dari akun ini
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ChangePasswordPage />
    </Suspense>
  );
}
