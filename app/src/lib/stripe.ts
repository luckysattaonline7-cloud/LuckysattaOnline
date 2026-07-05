import Stripe from "stripe";
import { PLAN_CATALOG, type PlanTier } from "@/lib/constants";

// Stripe is optional. When STRIPE_SECRET_KEY is absent the whole billing
// surface runs in "not configured" mode instead of crashing — the rest of the
// app is fully usable without it.
export const stripeEnabled = Boolean(process.env.STRIPE_SECRET_KEY);

export const stripe: Stripe | null = stripeEnabled
  ? new Stripe(process.env.STRIPE_SECRET_KEY as string, {
      apiVersion: "2025-02-24.acacia",
      typescript: true,
    })
  : null;

/** Stripe price id configured for a given tier (via env), or null. */
export function priceIdForTier(tier: PlanTier): string | null {
  const def = PLAN_CATALOG[tier];
  if (!def.priceEnvVar) return null;
  return process.env[def.priceEnvVar] || null;
}

/** Reverse lookup: which tier does a Stripe price id map to? */
export function tierForPriceId(priceId: string | null | undefined): PlanTier | null {
  if (!priceId) return null;
  for (const def of Object.values(PLAN_CATALOG)) {
    if (def.priceEnvVar && process.env[def.priceEnvVar] === priceId) {
      return def.tier;
    }
  }
  return null;
}

export function appUrl(): string {
  return process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
}
