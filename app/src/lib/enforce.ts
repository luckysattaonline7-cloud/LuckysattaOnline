import { getEntitlement } from "@/lib/entitlements";
import { isUnlimited } from "@/lib/constants";

export class CapExceededError extends Error {
  constructor(
    public readonly cap: number,
    public readonly requested: number
  ) {
    super(
      `Stream cap exceeded: your plan allows ${cap} concurrent streams, but ${requested} were requested.`
    );
    this.name = "CapExceededError";
  }
}

/**
 * THE enforcement gate. Call this in every server-side path that would result
 * in a workspace holding `proposedCount` streams. Throws CapExceededError when
 * the count would exceed the user's effective cap.
 *
 * Returns the resolved cap so callers can surface it in UI messaging.
 */
export async function assertStreamCap(
  userId: string,
  proposedCount: number
): Promise<number> {
  const { streamCap } = await getEntitlement(userId);
  if (!isUnlimited(streamCap) && proposedCount > streamCap) {
    throw new CapExceededError(streamCap, proposedCount);
  }
  return streamCap;
}
