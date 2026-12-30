"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { createUser, updateUser } from "./actions";

type EditableUser = { id: number; nik: string; name: string };

const field =
  "w-full rounded-xl border border-[#e1e3ea] bg-white px-3.5 py-2.5 text-xs text-[#071437] outline-none placeholder:text-[#5f6b7d] transition-shadow focus:border-[#1b84ff] focus:ring-4 focus:ring-[#1b84ff]/10";
const labelCls = "mb-1.5 block text-xs font-semibold text-[#071437]";

export default function UserFormDialog({ user }: { user?: EditableUser }) {
  const editing = Boolean(user);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // kembalikan fokus ke tombol pemicu saat dialog ditutup
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  const close = () => {
    setOpen(false);
    setError(null);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !pending && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, pending]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = editing ? await updateUser(fd) : await createUser(fd);
      if (!res.ok) return setError(res.error);
      close();
    });
  }

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        onClick={() => setOpen(true)}
        className={
          editing
            ? "inline-flex h-7 items-center rounded-lg border border-[#e1e3ea] px-2.5 text-[11px] font-semibold text-[#4b5675] transition-colors hover:border-[#1b84ff] hover:bg-blue-50 hover:text-[#1b84ff]"
            : "inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#056ee9] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#056ee9]"
        }
      >
        {editing ? "Edit" : "+ Tambah Akun"}
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(e) => e.target === e.currentTarget && !pending && close()}
          >
            <form
              onSubmit={onSubmit}
              role="dialog"
              aria-modal="true"
              aria-labelledby={editing ? "dialog-judul-edit" : "dialog-judul-tambah"}
              className="flex w-full min-w-0 max-w-[min(28rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#e1e3ea] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.12)]"
            >
            <div className="border-b border-[#f1f1f4] px-6 py-4">
              <h2
                id={editing ? "dialog-judul-edit" : "dialog-judul-tambah"}
                className="text-sm font-bold text-[#071437]"
              >
                {editing ? "Edit Akun" : "Tambah Akun"}
              </h2>
            </div>

            <div className="flex flex-col gap-4 px-6 py-5">
              {user && <input type="hidden" name="id" value={user.id} />}

              <div>
                <label htmlFor="user-nik" className={labelCls}>
                  NIK <span className="text-red-600">*</span>
                </label>
                <input
                  id="user-nik"
                  name="nik"
                  required
                  autoFocus
                  inputMode="numeric"
                  maxLength={8}
                  pattern="\d{8}"
                  defaultValue={user?.nik}
                  placeholder="8 digit angka"
                  className={field}
                />
                {editing && (
                  <p className="mt-1.5 text-[11px] text-[#5f6b7d]">
                    NIK dipakai untuk login. Mengubahnya mengganti NIK akun ini.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="user-name" className={labelCls}>
                  Nama <span className="text-red-600">*</span>
                </label>
                <input
                  id="user-name"
                  name="name"
                  required
                  maxLength={255}
                  defaultValue={user?.name}
                  className={field}
                />
              </div>

              {!editing && (
                <p className="rounded-xl border border-amber-200/70 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                  Password awal: <span className="font-semibold">profilecms</span>. Pengguna wajib
                  menggantinya saat pertama masuk.
                </p>
              )}

              {error && (
                <p role="alert" className="text-[13px] text-red-600">
                  {error}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-[#f1f1f4] px-6 py-4">
              <button
                type="button"
                onClick={close}
                disabled={pending}
                className="inline-flex h-9 items-center rounded-xl border border-[#e1e3ea] px-3.5 text-xs font-semibold text-[#4b5675] transition-colors hover:bg-[#f9f9fb] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pending}
                className="inline-flex h-9 items-center rounded-xl bg-[#056ee9] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#056ee9] disabled:opacity-50"
              >
                {pending ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
          </div>,
          document.body,
        )}
    </>
  );
}
