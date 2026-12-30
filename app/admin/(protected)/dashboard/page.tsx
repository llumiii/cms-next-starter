import { requireUser } from "@/lib/auth/dal";
import { getVisitStats } from "@/lib/stats";
import React, { Suspense } from "react";
import {
  Eye,
  Users as UsersIcon,
  CalendarCheck,
  TrendingUp,
  FileText,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

const fmt = (n: number) => n.toLocaleString("id-ID");

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  colorScheme,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ElementType;
  colorScheme: "blue" | "emerald" | "violet" | "amber";
}) {
  const styles = {
    blue: {
      bg: "bg-blue-50/80",
      text: "text-[#1b84ff]",
      border: "border-blue-100",
    },
    emerald: {
      bg: "bg-emerald-50/80",
      text: "text-[#17c653]",
      border: "border-emerald-100",
    },
    violet: {
      bg: "bg-purple-50/80",
      text: "text-[#7239ea]",
      border: "border-purple-100",
    },
    amber: {
      bg: "bg-amber-50/80",
      text: "text-[#f6c000]",
      border: "border-amber-100",
    },
  }[colorScheme];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#e1e3ea] bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.02)] transition-all hover:shadow-[0_4px_16px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#5f6b7d]">
          {label}
        </span>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${styles.bg} ${styles.text}`}
        >
          <Icon size={20} />
        </div>
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-[#071437] sm:text-3xl">
          {fmt(value)}
        </span>
      </div>
      <p className="mt-1 text-xs text-[#5f6b7d]">{description}</p>
    </div>
  );
}

async function DashboardPage() {
  const user = await requireUser();
  const { total, today, topPages } = await getVisitStats();

  return (
    <div className="flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-500/10 via-indigo-500/5 to-transparent p-6 sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#0b63c9]">
              Portal Administrator
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#071437] sm:text-3xl">
              Selamat datang kembali, {user.name} 👋
            </h1>
            <p className="mt-1 text-xs text-[#5f6b7d] sm:text-sm">
              Pantau performa website Sitcomasia dan kelola konten portal melalui ringkasan di bawah ini.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/pages"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#056ee9] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#056ee9]"
            >
              Kelola Halaman
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Kunjungan"
          value={total.views}
          description="Akumulasi seluruh tayangan halaman"
          icon={Eye}
          colorScheme="blue"
        />
        <StatCard
          label="Pengunjung Unik"
          value={total.visitors}
          description="Total IP unik yang mengunjungi web"
          icon={UsersIcon}
          colorScheme="emerald"
        />
        <StatCard
          label="Kunjungan Hari Ini"
          value={today.views}
          description="Tayangan halaman tercatat hari ini"
          icon={CalendarCheck}
          colorScheme="violet"
        />
        <StatCard
          label="Pengunjung Unik Hari Ini"
          value={today.visitors}
          description="Pengunjung aktif 24 jam terakhir"
          icon={TrendingUp}
          colorScheme="amber"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#e1e3ea] bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.02)] lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#f1f1f4] pb-4">
            <div>
              <h2 className="text-sm font-bold text-[#071437]">
                Halaman Terpopuler
              </h2>
              <p className="text-xs text-[#5f6b7d]">
                Rute halaman dengan volume tayangan tertinggi
              </p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-[#5f6b7d]">
              Live Track
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#f1f1f4] text-[#5f6b7d]">
                  <th className="pb-3 font-semibold uppercase tracking-wider">
                    Jalur Halaman (Path)
                  </th>
                  <th className="pb-3 text-right font-semibold uppercase tracking-wider">
                    Jumlah Tayangan
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f1f4]">
                {topPages.map((p, idx) => (
                  <tr key={p.path} className="group transition-colors hover:bg-[#f9f9fb]">
                    <td className="py-3.5 font-medium text-[#071437]">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold text-[#5f6b7d] group-hover:bg-blue-50 group-hover:text-[#1b84ff]">
                          {idx + 1}
                        </span>
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-[#4b5675]">
                          {p.path}
                        </code>
                      </div>
                    </td>
                    <td className="py-3.5 text-right font-bold text-[#071437]">
                      {fmt(p.views)}
                    </td>
                  </tr>
                ))}
                {topPages.length === 0 && (
                  <tr>
                    <td colSpan={2} className="py-8 text-center text-[#5f6b7d]">
                      Belum ada catatan aktivitas pengunjung
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-[#e1e3ea] bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.02)]">
            <h2 className="text-sm font-bold text-[#071437]">Aksi Cepat</h2>
            <p className="mt-0.5 text-xs text-[#5f6b7d]">
              Jalan pintas ke menu pengelolaan utama
            </p>

            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/admin/pages"
                className="group flex items-center justify-between rounded-xl border border-[#e1e3ea] p-3 transition-all hover:border-[#1b84ff] hover:bg-blue-50/30"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1b84ff]">
                    <FileText size={16} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#071437] group-hover:text-[#1b84ff]">
                      Halaman & Editor Visual
                    </span>
                    <span className="text-[11px] text-[#5f6b7d]">
                      Buat & edit halaman dengan Puck
                    </span>
                  </div>
                </div>
                <ArrowUpRight
                  size={14}
                  className="text-[#5f6b7d] group-hover:text-[#1b84ff]"
                />
              </Link>

              <Link
                href="/admin/pages"
                className="group flex items-center justify-between rounded-xl border border-[#e1e3ea] p-3 transition-all hover:border-[#1b84ff] hover:bg-blue-50/30"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#17c653]">
                    <FileText size={16} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#071437] group-hover:text-[#1b84ff]">
                      Menu Navigasi
                    </span>
                    <span className="text-[11px] text-[#5f6b7d]">
                      Atur link & dropdown navbar
                    </span>
                  </div>
                </div>
                <ArrowUpRight
                  size={14}
                  className="text-[#5f6b7d] group-hover:text-[#1b84ff]"
                />
              </Link>

              <Link
                href="/admin/user-management"
                className="group flex items-center justify-between rounded-xl border border-[#e1e3ea] p-3 transition-all hover:border-[#1b84ff] hover:bg-blue-50/30"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-[#7239ea]">
                    <UsersIcon size={16} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#071437] group-hover:text-[#1b84ff]">
                      Manajemen Akun
                    </span>
                    <span className="text-[11px] text-[#5f6b7d]">
                      Tambah, reset & hak akses
                    </span>
                  </div>
                </div>
                <ArrowUpRight
                  size={14}
                  className="text-[#5f6b7d] group-hover:text-[#1b84ff]"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <DashboardPage />
    </Suspense>
  );
}
