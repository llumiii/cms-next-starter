import { requireUser } from "@/lib/auth/dal";
import { CHANGE_PASSWORD_PATH } from "@/lib/auth/constants";
import { logout } from "../login/actions";
import { LogOut, KeyRound, Globe } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import DashboardSidebar from "@/components/DashboardSidebar";

export default async function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  // akun yang masih memakai password bawaan dikunci ke halaman ganti password
  if (!user.passwordChanged) redirect(CHANGE_PASSWORD_PATH);

  // Inisial nama untuk avatar Metronic
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("");

  return (
    <div className="flex min-h-dvh flex-col bg-[#f4f6fa] text-[#071437]">
      {/* Metronic Top Navbar */}
      <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between border-b border-[#e1e3ea] bg-white px-4 shadow-[0_2px_4px_rgba(0,0,0,0.02)] sm:px-6">
        <div className="flex items-center gap-3 sm:gap-6">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <Image
              src="/media/logo/sitcomicon-sq.png"
              alt="Sitcomasia Icon"
              width={30}
              height={30}
              className="h-7 w-7 object-contain"
            />
            <div className="flex flex-col leading-none">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0b63c9]">
                Sitcomasia
              </span>
              <span className="text-sm font-bold tracking-tight text-[#071437]">
                CMS Portal
              </span>
            </div>
          </Link>

          <div className="h-5 w-px bg-[#e1e3ea]" />

          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-lg border border-[#e1e3ea] bg-[#f9f9fb] px-2.5 py-1.5 text-xs font-semibold text-[#4b5675] transition-colors hover:border-[#1b84ff] hover:bg-blue-50/50 hover:text-[#1b84ff] sm:inline-flex"
            title="Buka Website Publik"
          >
            <Globe size={13} />
            <span>Lihat Website</span>
          </Link>
        </div>

        {/* User bar & Actions */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 pl-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-[#1b84ff] ring-1 ring-blue-100">
              {initials || "U"}
            </div>
            <div className="hidden flex-col sm:flex">
              <span className="max-w-[160px] truncate text-xs font-semibold text-[#071437] lg:max-w-xs">
                {user.name}
              </span>
              <span className="text-[11px] text-[#5f6b7d]">
                NIK: {user.nik}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 border-l border-[#e1e3ea] pl-2 sm:gap-2 sm:pl-4">
            <Link
              href={CHANGE_PASSWORD_PATH}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e1e3ea] bg-white px-2.5 text-xs font-semibold text-[#4b5675] shadow-xs transition-colors hover:border-[#1b84ff] hover:bg-blue-50/40 hover:text-[#1b84ff]"
              title="Ganti Password"
            >
              <KeyRound size={13} />
              <span className="hidden md:inline">Ubah Password</span>
            </Link>

            <form action={logout}>
              <button
                type="submit"
                aria-label="Keluar"
                title="Keluar dari akun"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e1e3ea] bg-white text-[#5f6b7d] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none"
              >
                <LogOut size={14} />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Layout Container with Sidebar and Content */}
      <div className="flex min-h-0 flex-1">
        <aside className="relative z-40 hidden w-64 shrink-0 border-r border-[#e1e3ea] bg-white md:block">
          <div className="sticky top-16 h-[calc(100dvh-4rem)] overflow-y-auto">
            <DashboardSidebar />
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          {/* Mobile navigation header */}
          <div className="border-b border-[#e1e3ea] bg-white px-4 py-2.5 md:hidden">
            <DashboardSidebar isMobile />
          </div>

          <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
