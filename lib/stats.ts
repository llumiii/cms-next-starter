// lib/stats.ts
import "server-only";
import { connection } from "next/server";
import { count, countDistinct, desc, gte } from "drizzle-orm";
import { db } from "@/db";
import { pageViews } from "@/db/schema";

const WIB_OFFSET = 7 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export async function getVisitStats() {
  await connection(); // Date.now() di bawah ini hanya boleh jalan saat request

  // awal hari ini menurut WIB (UTC+7), dalam bentuk UTC
  const startOfToday = new Date(Math.floor((Date.now() + WIB_OFFSET) / DAY) * DAY - WIB_OFFSET);

  const [[total], [today], topPages] = await Promise.all([
    db
      .select({ views: count(), visitors: countDistinct(pageViews.visitorId) })
      .from(pageViews),
    db
      .select({ views: count(), visitors: countDistinct(pageViews.visitorId) })
      .from(pageViews)
      .where(gte(pageViews.createdAt, startOfToday)),
    db
      .select({ path: pageViews.path, views: count() })
      .from(pageViews)
      .groupBy(pageViews.path)
      .orderBy(desc(count()))
      .limit(5),
  ]);

  return { total, today, topPages };
}