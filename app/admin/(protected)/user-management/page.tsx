import { Suspense } from "react";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth/dal";
import UserFormDialog from "./UserFormDialog";
import UserRowActions from "./UserRowActions";
import { Users, ShieldCheck, ShieldOff, KeyRound } from "lucide-react";

const formatDate = (d: Date) =>
  new Date(d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

async function UserManagementPage() {
  const current = await requireUser();

  const rows = await db
    .select({
      id: users.id,
      nik: users.nik,
      name: users.name,
      passwordChanged: users.passwordChanged,
      isActive: users.isActive,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(asc(users.name));

  const total = rows.length;
  const active = rows.filter((r) => r.isActive).length;
  const inactive = total - active;
  const defaultPw = rows.filter((r) => !r.passwordChanged).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#071437] sm:text-2xl">
            Manajemen Pengguna
          </h1>
          <p className="mt-1 text-xs text-[#5f6b7d]">
            Kelola akun CMS: tambah, edit, nonaktifkan, dan reset password.
          </p>
        </div>
        <UserFormDialog />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Akun", value: total, icon: Users, tone: "bg-blue-50 text-[#1b84ff]" },
          { label: "Akun Aktif", value: active, icon: ShieldCheck, tone: "bg-emerald-50 text-[#17c653]" },
          { label: "Akun Nonaktif", value: inactive, icon: ShieldOff, tone: "bg-red-50 text-red-500" },
          { label: "Password Bawaan", value: defaultPw, icon: KeyRound, tone: "bg-amber-50 text-[#f6c000]" },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-[#e1e3ea] bg-white p-5 shadow-[0_2px_6px_rgba(0,0,0,0.02)]"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5f6b7d]">{label}</p>
              <p className="mt-1 text-2xl font-bold text-[#071437]">{value}</p>
            </div>
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
              <Icon size={18} />
            </span>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e1e3ea] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.02)]">
        <div className="flex items-center justify-between border-b border-[#f1f1f4] px-5 py-4">
          <h2 className="text-sm font-bold text-[#071437]">Daftar Akun</h2>
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-[#5f6b7d]">
            {total} akun
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-[#e1e3ea] bg-[#f9f9fb] text-[#5f6b7d]">
              <tr>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">NIK</th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">Nama</th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">Status</th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">Password</th>
                <th scope="col" className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider">Dibuat</th>
                <th scope="col" className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f1f4] text-[#071437]">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#5f6b7d]">
                    Belum ada akun.
                  </td>
                </tr>
              )}
              {rows.map((r) => (
                <tr key={r.id} className="align-middle transition-colors hover:bg-[#f9f9fb]">
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] font-semibold text-[#4b5675]">
                    {r.nik}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#071437]">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[11px] font-bold text-[#0b63c9]">
                        {r.name
                          .split(" ")
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((n) => n[0].toUpperCase())
                          .join("")}
                      </span>
                      <div className="flex flex-col">
                        <span>{r.name}</span>
                        {r.id === current.id && (
                          <span className="text-[10px] font-medium text-[#056ee9]">Akun Anda</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                        r.isActive
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60"
                          : "bg-red-50 text-red-600 ring-1 ring-red-200/60"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          r.isActive ? "bg-[#17c653]" : "bg-red-500"
                        }`}
                      />
                      {r.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                        r.passwordChanged
                          ? "bg-slate-100 text-[#4b5675] ring-1 ring-slate-200"
                          : "bg-amber-50 text-amber-700 ring-1 ring-amber-200/60"
                      }`}
                    >
                      {r.passwordChanged ? "Sudah diubah" : "Masih bawaan"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-[#5f6b7d]">
                    {formatDate(r.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <UserFormDialog user={{ id: r.id, nik: r.nik, name: r.name }} />
                      <UserRowActions
                        id={r.id}
                        name={r.name}
                        isActive={r.isActive}
                        isSelf={r.id === current.id}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <UserManagementPage />
    </Suspense>
  );
}
