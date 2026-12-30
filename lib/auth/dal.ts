// src/lib/auth/dal.ts
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { SESSION_COOKIE, hashToken } from "./session";

// cache() = dalam satu request, query hanya jalan sekali
export const getCurrentUser = cache(async () => {
  await connection();

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const [row] = await db
    .select({
      id: users.id,
      nik: users.nik,
      name: users.name,
      passwordChanged: users.passwordChanged,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.id, hashToken(token)),
        // akun yang dinonaktifkan tidak boleh punya sesi yang masih sahih
        eq(users.isActive, true),
        // dibandingkan di SQL dengan UTC_TIMESTAMP(), bukan Date dari Node:
        // kolom datetime disimpan dalam UTC dan fsp=0, sehingga perbandingan
        // memakai jam aplikasi bisa meloloskan sesi yang sudah kedaluwarsa
        sql`${sessions.expiresAt} > UTC_TIMESTAMP()`
      )
    )
    .limit(1);

  return row ?? null;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}