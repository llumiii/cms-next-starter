"use server";

import { z } from "zod";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth/dal";
import { hashPassword } from "@/lib/auth/password";
import { deleteAllSessionsForUser } from "@/lib/auth/session";
import { DEFAULT_PASSWORD, NIK_PATTERN } from "@/lib/auth/constants";

export type UserActionResult = { ok: true } | { ok: false; error: string };

const userSchema = z.object({
  nik: z.string().trim().regex(NIK_PATTERN, "NIK harus 8 digit angka"),
  name: z.string().trim().min(1, "Nama wajib diisi").max(255, "Nama maksimal 255 karakter"),
});

const idSchema = z.coerce.number().int().positive();

const invalid = (parsed: { error: z.ZodError }): UserActionResult => ({
  ok: false,
  error: parsed.error.issues[0]?.message ?? "Data tidak valid",
});

const isDuplicateNik = async (nik: string, excludeId?: number) => {
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(excludeId ? and(eq(users.nik, nik), ne(users.id, excludeId)) : eq(users.nik, nik))
    .limit(1);
  return Boolean(existing);
};

export async function createUser(formData: FormData): Promise<UserActionResult> {
  await requireUser();

  const parsed = userSchema.safeParse({
    nik: formData.get("nik"),
    name: formData.get("name"),
  });
  if (!parsed.success) return invalid(parsed);

  if (await isDuplicateNik(parsed.data.nik)) {
    return { ok: false, error: "NIK sudah terdaftar" };
  }

  await db.insert(users).values({
    nik: parsed.data.nik,
    name: parsed.data.name,
    passwordHash: await hashPassword(DEFAULT_PASSWORD),
    passwordChanged: false,
    isActive: true,
  });

  revalidatePath("/admin/user-management");
  return { ok: true };
}

export async function updateUser(formData: FormData): Promise<UserActionResult> {
  await requireUser();

  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { ok: false, error: "Akun tidak valid" };

  const parsed = userSchema.safeParse({
    nik: formData.get("nik"),
    name: formData.get("name"),
  });
  if (!parsed.success) return invalid(parsed);

  if (await isDuplicateNik(parsed.data.nik, id.data)) {
    return { ok: false, error: "NIK sudah terdaftar" };
  }

  await db
    .update(users)
    .set({ nik: parsed.data.nik, name: parsed.data.name })
    .where(eq(users.id, id.data));

  revalidatePath("/admin/user-management");
  return { ok: true };
}

export async function setUserActive(id: number, active: boolean): Promise<UserActionResult> {
  const current = await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Akun tidak valid" };

  if (parsedId.data === current.id && !active) {
    return { ok: false, error: "Tidak bisa menonaktifkan akun sendiri" };
  }

  await db.update(users).set({ isActive: active }).where(eq(users.id, parsedId.data));

  // sesi yang sudah ada harus mati agar akun nonaktif tidak tetap bisa memakai CMS
  if (!active) await deleteAllSessionsForUser(parsedId.data);

  revalidatePath("/admin/user-management");
  return { ok: true };
}

export async function resetUserPassword(id: number): Promise<UserActionResult> {
  const current = await requireUser();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Akun tidak valid" };

  if (parsedId.data === current.id) {
    return { ok: false, error: "Gunakan menu Ubah Password untuk akun sendiri" };
  }

  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(DEFAULT_PASSWORD),
      passwordChanged: false,
    })
    .where(eq(users.id, parsedId.data));

  await deleteAllSessionsForUser(parsedId.data);

  revalidatePath("/admin/user-management");
  return { ok: true };
}
