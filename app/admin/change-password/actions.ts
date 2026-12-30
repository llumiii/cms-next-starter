"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth/dal";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  DEFAULT_PASSWORD,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "@/lib/auth/constants";

export type ChangePasswordState = { error?: string } | undefined;

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi").max(MAX_PASSWORD_LENGTH),
    newPassword: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Password baru minimal ${MIN_PASSWORD_LENGTH} karakter`)
      .max(MAX_PASSWORD_LENGTH),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi").max(MAX_PASSWORD_LENGTH),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  })
  // tanpa ini akun bisa tetap memakai password bawaan padahal flag sudah dianggap selesai
  .refine((d) => d.newPassword !== DEFAULT_PASSWORD, {
    message: "Password baru tidak boleh sama dengan password bawaan",
    path: ["newPassword"],
  });

export async function changePassword(
  _prev: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const user = await requireUser();

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const [row] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);

  const valid = row
    ? await verifyPassword(row.passwordHash, parsed.data.currentPassword).catch(() => false)
    : false;

  if (!valid) return { error: "Password saat ini salah" };

  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(parsed.data.newPassword),
      passwordChanged: true,
    })
    .where(eq(users.id, user.id));

  revalidatePath("/admin", "layout");
  redirect("/admin/dashboard");
}
