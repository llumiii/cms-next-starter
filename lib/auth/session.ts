// src/lib/auth/session.ts
import "server-only";
import { cookies } from "next/headers";
import { randomBytes, createHash } from "node:crypto";
import { sql, eq } from "drizzle-orm";
import { db } from "@/db";
import { sessions } from "@/db/schema";

export const SESSION_COOKIE = "session";
const DURATION_MS = 1000 * 60 * 60 * 24 * 7;

export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const cookieOptions = (expiresAt: Date) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  expires: expiresAt,
  path: "/",
});

export async function createSession(userId: number) {
  const jar = await cookies();

  const previous = jar.get(SESSION_COOKIE)?.value;
  if (previous) {
    await db.delete(sessions).where(eq(sessions.id, hashToken(previous)));
  }

  const token = randomBytes(32).toString("base64url");

  // expires_at ditulis lewat UTC_TIMESTAMP() agar nilainya sejalur dengan
  // perbandingan di dal.ts; interval ditulis literal karena `INTERVAL ?
  // MICROSECOND` dibaca MySQL sebagai pecahan detik, bukan durasi penuh
  await db.insert(sessions).values({
    id: hashToken(token),
    userId,
    expiresAt: sql.raw(
      `UTC_TIMESTAMP() + INTERVAL ${Math.floor(DURATION_MS / 1000)} SECOND`
    ),
  });

  jar.set(SESSION_COOKIE, token, cookieOptions(new Date(Date.now() + DURATION_MS)));
}

export async function deleteSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  }
  jar.set(SESSION_COOKIE, "", { ...cookieOptions(new Date(0)), maxAge: 0 });
}

export async function deleteAllSessionsForUser(userId: number) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}
