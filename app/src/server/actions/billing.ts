"use server";

import { prisma } from "@/lib/db";
import { assertUser } from "@/lib/authz";
import { stripe, stripeEnabled, priceIdForTier, appUrl } from "@/lib/stripe";
import type { PlanTier } from "@/lib/constants";

export interface BillingResult {
  ok: boolean;
  url?: string;
  error?: string;
}

/** Ensure the user has a Stripe customer id, creating one if needed. */
async function ensureCustomer(userId: string, email: string): Promise<string> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.stripeCustomerId) return user.stripeCustomerId;

  const customer = await stripe!.customers.create({
    email,
    metadata: { userId },
  });
  await prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId: customer.id },
  });
  return customer.id;
}

/** Start a Stripe Checkout session for the given tier. Returns a redirect URL. */
export async function createCheckoutSession(tier: PlanTier): Promise<BillingResult> {
  const user = await assertUser();
  if (!stripeEnabled || !stripe) {
    return { ok: false, error: "Billing is not configured on this deployment." };
  }
  const priceId = priceIdForTier(tier);
  if (!priceId) {
    return { ok: false, error: `No Stripe price configured for the ${tier} plan.` };
  }

  const customerId = await ensureCustomer(user.id, user.email);
  const base = appUrl();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${base}/billing?status=success`,
    cancel_url: `${base}/billing?status=cancel`,
    metadata: { userId: user.id, tier },
    subscription_data: { metadata: { userId: user.id } },
    allow_promotion_codes: true,
  });

  return { ok: true, url: session.url ?? undefined };
}

/** Open the Stripe Billing Portal for self-serve upgrades/downgrades/cancel. */
export async function createPortalSession(): Promise<BillingResult> {
  const user = await assertUser();
  if (!stripeEnabled || !stripe) {
    return { ok: false, error: "Billing is not configured on this deployment." };
  }
  const dbUser = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!dbUser.stripeCustomerId) {
    return { ok: false, error: "No billing account yet — subscribe to a paid plan first." };
  }

  const portal = await stripe.billingPortal.sessions.create({
    customer: dbUser.stripeCustomerId,
    return_url: `${appUrl()}/billing`,
  });
  return { ok: true, url: portal.url };
}
