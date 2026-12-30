// app/api/track/route.ts
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pageViews } from "@/db/schema";

const BOT = /bot|crawl|spider|slurp|headless|preview/i;
const IGNORED = ["/admin", "/api"];
const done = () => new NextResponse(null, { status: 204 });

export async function POST(req: NextRequest) {
  if (BOT.test(req.headers.get("user-agent") ?? "")) return done();

  const body = await req.json().catch(() => null);
  const path = typeof body?.path === "string" ? body.path.slice(0, 255) : "";
  if (!path.startsWith("/") || IGNORED.some((p) => path.startsWith(p))) return done();

  const jar = await cookies();
  let visitorId = jar.get("vid")?.value;
  if (!visitorId || visitorId.length !== 36) {
    visitorId = randomUUID();
    jar.set("vid", visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }

  await db.insert(pageViews).values({ path, visitorId, createdAt: new Date() });
  return done();
}