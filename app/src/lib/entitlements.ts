import { prisma } from "@/lib/db";
import {
  DEFAULT_TIER,
  ENTITLED_STATUSES,
  PLAN_CATALOG,
  type PlanTier,
  type SubStatus,
} from "@/lib/constants";

export interface Entitlement {
  tier: PlanTier;
  streamCap: number; // -1 = unlimited
  source: "override" | "subscription" | "default";
  status: SubStatus | null;
}

/**
 * Resolve the *effective* plan for a user. This is the single source of truth
 * for what a user is allowed to do. Precedence:
 *   1. admin tierOverride (comp or forced-downgrade) — always wins
 *   2. an active/trialing/past_due subscription's plan
 *   3. STARTER default
 * The client is NEVER trusted for this; every mutation re-derives it server-side.
 */
export async function getEntitlement(userId: string): Promise<Entitlement> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { subscription: { include: { plan: true } } },
  });

  if (!user) {
    return { tier: DEFAULT_TIER, streamCap: PLAN_CATALOG[DEFAULT_TIER].streamCap, source: "default", status: null };
  }

  // 1. Admin override.
  if (user.tierOverride && isPlanTier(user.tierOverride)) {
    return {
      tier: user.tierOverride,
      streamCap: PLAN_CATALOG[user.tierOverride].streamCap,
      source: "override",
      status: (user.subscription?.status as SubStatus) ?? null,
    };
  }

  // 2. Active subscription.
  const sub = user.subscription;
  if (sub && ENTITLED_STATUSES.includes(sub.status as SubStatus)) {
    const tier = (sub.plan.tier as PlanTier) ?? DEFAULT_TIER;
    return {
      tier,
      streamCap: sub.plan.streamCap,
      source: "subscription",
      status: sub.status as SubStatus,
    };
  }

  // 3. Default.
  return {
    tier: DEFAULT_TIER,
    streamCap: PLAN_CATALOG[DEFAULT_TIER].streamCap,
    source: "default",
    status: (sub?.status as SubStatus) ?? null,
  };
}

/** Convenience: just the numeric cap. */
export async function getStreamCap(userId: string): Promise<number> {
  return (await getEntitlement(userId)).streamCap;
}

function isPlanTier(v: string): v is PlanTier {
  return v === "STARTER" || v === "PRO" || v === "ENTERPRISE";
}
