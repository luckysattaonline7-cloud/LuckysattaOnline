"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/authz";
import { PLAN_TIERS, type PlanTier } from "@/lib/constants";

export interface AdminResult {
  ok: boolean;
  error?: string;
}

/** Block or unblock a tenant. Writes an audit row. */
export async function setUserBlocked(
  targetId: string,
  blocked: boolean
): Promise<AdminResult> {
  const admin = await assertAdmin();

  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) return { ok: false, error: "User not found." };
  if (target.id === admin.id) return { ok: false, error: "You cannot block yourself." };

  await prisma.$transaction([
    prisma.user.update({
      where: { id: targetId },
      data: { isBlocked: blocked },
    }),
    prisma.adminAction.create({
      data: {
        actorId: admin.id,
        targetId,
        type: blocked ? "BLOCK_USER" : "UNBLOCK_USER",
      },
    }),
  ]);

  revalidatePath("/admin/tenants");
  revalidatePath("/admin");
  return { ok: true };
}

/**
 * Set or clear an admin tier override. Passing null clears it (user reverts to
 * their real subscription). This is the real version of the mock's
 * "Toggle Tier Ceiling" button.
 */
export async function setTierOverride(
  targetId: string,
  tier: PlanTier | null
): Promise<AdminResult> {
  const admin = await assertAdmin();
  if (tier !== null && !PLAN_TIERS.includes(tier)) {
    return { ok: false, error: "Invalid tier." };
  }

  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) return { ok: false, error: "User not found." };

  await prisma.$transaction([
    prisma.user.update({
      where: { id: targetId },
      data: { tierOverride: tier },
    }),
    prisma.adminAction.create({
      data: {
        actorId: admin.id,
        targetId,
        type: tier ? "TIER_OVERRIDE_SET" : "TIER_OVERRIDE_CLEAR",
        detail: JSON.stringify({ from: target.tierOverride, to: tier }),
      },
    }),
  ]);

  revalidatePath("/admin/tenants");
  revalidatePath("/admin");
  return { ok: true };
}
