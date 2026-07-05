import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { User } from "@prisma/client";

/**
 * Authorization helpers. The JWT holds an id + a snapshot role, but block state
 * and tier overrides can change after login — so authoritative checks always
 * re-read the User row from the DB. This is what makes admin "block" take
 * effect on the very next request.
 */

export class AuthError extends Error {}
export class ForbiddenError extends Error {}

/** Returns the fresh DB user for the current session, or null if unauthenticated. */
export async function getCurrentUser(): Promise<User | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return prisma.user.findUnique({ where: { id: session.user.id } });
}

/** Require any authenticated, non-blocked user. Redirects otherwise. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.isBlocked) redirect("/blocked");
  return user;
}

/** Require an admin. Non-admins are sent to the app; anons to login. */
export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.isBlocked) redirect("/blocked");
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}

/**
 * For use inside server actions / API routes where throwing is preferable to
 * redirecting. Throws AuthError/ForbiddenError.
 */
export async function assertUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Not authenticated.");
  if (user.isBlocked) throw new ForbiddenError("Account is blocked.");
  return user;
}

export async function assertAdmin(): Promise<User> {
  const user = await assertUser();
  if (user.role !== "ADMIN") throw new ForbiddenError("Admin access required.");
  return user;
}
