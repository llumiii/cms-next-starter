"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  PanelTop,
  Settings,
  type LucideIcon,
} from "lucide-react";

type MenuItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
};

const MENU: MenuItem[] = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
    description: "Statistik & ringkasan",
  },
  {
    label: "Pages",
    href: "/admin/pages",
    icon: PanelTop,
    description: "Halaman & menu navigasi",
  },
  {
    label: "Site Settings",
    href: "/admin/site-settings",
    icon: Settings,
    description: "Favicon & judul halaman",
  },
  {
    label: "User Management",
    href: "/admin/user-management",
    icon: Users,
    description: "Kelola akun pengelola",
  },
];

export default function DashboardSidebar({
  isMobile = false,
}: {
  isMobile?: boolean;
}) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  if (isMobile) {
    return (
      <nav
        aria-label="CMS Mobile Navigation"
        className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none"
      >
        {MENU.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                active
                  ? "bg-[#056ee9] text-white shadow-xs"
                  : "bg-slate-100 text-[#4b5675] hover:bg-slate-200 hover:text-[#071437]"
              }`}
            >
              <Icon size={14} className={active ? "text-white" : "text-[#5f6b7d]"} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="CMS Navigation" className="flex flex-col gap-6 p-4">
      <div>
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#5f6b7d]">
          Navigasi Menu
        </p>

        <ul className="flex flex-col gap-1">
          {MENU.map(({ label, href, icon: Icon, description }) => {
            const active = isActive(href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                    active
                      ? "bg-blue-50/80 text-[#0b63c9] shadow-xs"
                      : "text-[#4b5675] hover:bg-[#f9f9fb] hover:text-[#071437]"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      active
                        ? "bg-[#056ee9] text-white shadow-xs"
                        : "bg-slate-100 text-[#5f6b7d] group-hover:bg-blue-50 group-hover:text-[#0b63c9]"
                    }`}
                  >
                    <Icon size={16} />
                  </span>
                  <div className="flex flex-col">
                    <span className="leading-tight">{label}</span>
                    <span
                      className={`text-[10px] font-normal leading-tight ${
                        active
                          ? "text-[#0b63c9]"
                          : "text-[#5f6b7d] group-hover:text-[#4b5675]"
                      }`}
                    >
                      {description}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="rounded-xl border border-[#e1e3ea] bg-[#f9f9fb] p-3 text-xs">
        <div className="mb-1 font-semibold text-[#071437]">Bantuan CMS</div>
        <p className="text-[11px] leading-relaxed text-[#5f6b7d]">
          Gunakan menu ini untuk membuat halaman visual, mengatur navigasi navbar, dan mengelola akun admin.
        </p>
      </div>
    </nav>
  );
}
