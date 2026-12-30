"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, deleteSession } from "@/lib/auth/session";
import {
  MAX_PASSWORD_LENGTH,
  NIK_LENGTH,
  NIK_PATTERN,
} from "@/lib/auth/constants";
import {
  clearAccountFailures,
  getClientIp,
  isRateLimited,
  recordFailure,
} from "@/lib/auth/rate-limit";

const GENERIC_ERROR = "NIK atau password salah";

const loginSchema = z.object({
  nik: z
    .string({ message: "NIK atau password salah" })
    .trim()
    .max(NIK_LENGTH, GENERIC_ERROR)
    .regex(NIK_PATTERN, GENERIC_ERROR),
  password: z
    .string({ message: GENERIC_ERROR })
    .min(1, GENERIC_ERROR)
    .max(MAX_PASSWORD_LENGTH, GENERIC_ERROR),
});

export type LoginState = { error?: string } | undefined;

let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword("dummy-password-never-matches"));

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const raw = {
    nik: formData.get("nik"),
    password: formData.get("password"),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { error: GENERIC_ERROR };

  const { nik, password } = parsed.data;
  const ip = await getClientIp();

  if (await isRateLimited(ip, nik)) {
    return { error: GENERIC_ERROR };
  }

  const [user] = await db
    .select({
      id: users.id,
      passwordHash: users.passwordHash,
      passwordChanged: users.passwordChanged,
      isActive: users.isActive,
    })
    .from(users)
    .where(eq(users.nik, nik))
    .limit(1);

  // akun nonaktif tetap diverifikasi hash-nya supaya waktu responsnya sama
  // dengan NIK yang tidak terdaftar (tidak membocorkan status akun)
  const storedHash = user?.passwordHash ?? (await getDummyHash());
  const valid = await verifyPassword(storedHash, password).catch(() => false);

  if (!user || !valid || !user.isActive) {
    await recordFailure(ip, nik);
    return { error: GENERIC_ERROR };
  }

  await clearAccountFailures(nik);
  await createSession(user.id);
  redirect(user.passwordChanged ? "/admin/dashboard" : "/admin/change-password");
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}
