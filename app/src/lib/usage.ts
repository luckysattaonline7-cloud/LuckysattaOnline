import { prisma } from "@/lib/db";
import type { UsageKind } from "@/lib/constants";

/** Record a real usage event. Fire-and-forget friendly (never throws upward). */
export async function recordUsage(
  userId: string,
  kind: UsageKind,
  meta?: Record<string, unknown>
): Promise<void> {
  try {
    await prisma.usageEvent.create({
      data: {
        userId,
        kind,
        meta: meta ? JSON.stringify(meta) : null,
      },
    });
  } catch (err) {
    // Usage tracking must never break a user flow.
    console.error("recordUsage failed", err);
  }
}
