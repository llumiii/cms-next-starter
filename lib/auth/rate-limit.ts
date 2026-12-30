import "server-only";
import { headers } from "next/headers";
import { and, count, eq, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";

const WINDOW_SECONDS = 60;
const MAX_PER_IP = 10;
const MAX_PER_ACCOUNT = 5;
const LOCKOUT_SECONDS = 15 * 60;

// kolom datetime disimpan lewat UTC, jadi perbandingan waktu dilakukan di SQL
// dengan UTC_TIMESTAMP() agar tidak bergantung time_zone sesi MySQL (WIB).
// Interval harus literal utuh: `INTERVAL ? MICROSECOND` hanya mengurangi 0,06
// detik untuk 60000 karena MySQL membaca parameter sebagai pecahan detik.
const utcNowMinus = (seconds: number) =>
  sql.raw(`UTC_TIMESTAMP() - INTERVAL ${seconds} SECOND`);

export async function getClientIp() {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";
  return ip.slice(0, 45);
}

async function countFailures(identifier: string) {
  const [row] = await db
    .select({ n: count() })
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.identifier, identifier),
        sql`${loginAttempts.createdAt} >= ${utcNowMinus(WINDOW_SECONDS)}`
      )
    );
  return row.n;
}

export async function isRateLimited(ip: string, account: string) {
  const [byIp, byAccount] = await Promise.all([
    countFailures(`ip:${ip}`),
    countFailures(`acct:${account}`),
  ]);
  return byIp >= MAX_PER_IP || byAccount >= MAX_PER_ACCOUNT;
}

export async function recordFailure(ip: string, account: string) {
  await db.insert(loginAttempts).values([
    { identifier: `ip:${ip}`, createdAt: sql`UTC_TIMESTAMP()` },
    { identifier: `acct:${account}`, createdAt: sql`UTC_TIMESTAMP()` },
  ]);

  if (Math.random() < 0.02) {
    await db
      .delete(loginAttempts)
      .where(lt(loginAttempts.createdAt, utcNowMinus(LOCKOUT_SECONDS)));
  }
}

export async function clearAccountFailures(account: string) {
  await db.delete(loginAttempts).where(eq(loginAttempts.identifier, `acct:${account}`));
}
