import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Lightweight edge gate. It only checks for the *presence* of a session cookie
 * to keep unauthenticated users out of app/admin routes cheaply. Authoritative
 * role + block checks happen in the server components via src/lib/authz.ts
 * (which reads the DB) — middleware can't touch Prisma on the edge.
 */
const PROTECTED_PREFIXES = ["/dashboard", "/workspace", "/billing", "/admin"];

function hasSessionCookie(req: NextRequest): boolean {
  // NextAuth v5 cookie names (secure prefix in prod).
  return (
    req.cookies.has("authjs.session-token") ||
    req.cookies.has("__Secure-authjs.session-token")
  );
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const needsAuth = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
  if (needsAuth && !hasSessionCookie(req)) {
    const url = new URL("/login", req.url);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/workspace/:path*", "/billing/:path*", "/admin/:path*"],
};
