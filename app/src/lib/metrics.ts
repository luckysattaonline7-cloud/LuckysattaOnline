import { prisma } from "@/lib/db";
import { ENTITLED_STATUSES, type SubStatus } from "@/lib/constants";

export interface PlatformMetrics {
  mrrCents: number;
  activeSubscribers: number;
  totalUsers: number;
  totalWorkspaces: number;
  totalStreams: number;
  activePlayers: number; // distinct users with a PLAYER_START/STREAM_ADD in last 24h
  newSignups7d: number;
  subscribersByTier: { tier: string; count: number }[];
}

/**
 * All figures are REAL — derived from the DB. This replaces the mock's
 * Math.random() CPU/bandwidth theater. MRR = sum of monthly price across
 * subscriptions in an entitled (paying) status.
 */
export async function getPlatformMetrics(): Promise<PlatformMetrics> {
  const entitled = ENTITLED_STATUSES as SubStatus[];

  const [
    totalUsers,
    totalWorkspaces,
    totalStreams,
    activeSubs,
    recentUsage,
    newSignups7d,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.workspace.count(),
    prisma.stream.count(),
    prisma.subscription.findMany({
      where: { status: { in: entitled } },
      include: { plan: true },
    }),
    prisma.usageEvent.findMany({
      where: {
        kind: { in: ["STREAM_ADD", "PLAYER_START"] },
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
      select: { userId: true },
    }),
    prisma.usageEvent.count({
      where: {
        kind: "SIGNUP",
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  // MRR: only count paid plans (monthlyCents > 0).
  const mrrCents = activeSubs.reduce((sum, s) => sum + (s.plan?.monthlyCents ?? 0), 0);

  const byTier = new Map<string, number>();
  for (const s of activeSubs) {
    if ((s.plan?.monthlyCents ?? 0) > 0) {
      byTier.set(s.plan.tier, (byTier.get(s.plan.tier) ?? 0) + 1);
    }
  }
  const activeSubscribers = Array.from(byTier.values()).reduce((a, b) => a + b, 0);

  const activePlayers = new Set(recentUsage.map((u) => u.userId)).size;

  return {
    mrrCents,
    activeSubscribers,
    totalUsers,
    totalWorkspaces,
    totalStreams,
    activePlayers,
    newSignups7d,
    subscribersByTier: Array.from(byTier.entries()).map(([tier, count]) => ({
      tier,
      count,
    })),
  };
}
