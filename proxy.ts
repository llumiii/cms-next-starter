import { NextRequest, NextResponse } from "next/server";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function proxy(req: NextRequest) {
  const token = req.cookies.get("session")?.value;

  if (!token || !TOKEN_PATTERN.test(token)) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/dashboard/:path*",
    "/admin/pages/:path*",
    "/admin/user-management/:path*",
    "/admin/change-password/:path*",
    "/page",
    "/page/edit/:path*",
    "/page/layout/:path*",
  ],
};
