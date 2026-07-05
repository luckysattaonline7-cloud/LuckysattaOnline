// Central source of truth for the "enum" string unions. SQLite has no native
// enums, so we model them as validated string constants shared across the app.

export const ROLES = ["CUSTOMER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const PLAN_TIERS = ["STARTER", "PRO", "ENTERPRISE"] as const;
export type PlanTier = (typeof PLAN_TIERS)[number];

export const SUB_STATUSES = [
  "TRIALING",
  "ACTIVE",
  "PAST_DUE",
  "CANCELED",
  "INCOMPLETE",
  "UNPAID",
] as const;
export type SubStatus = (typeof SUB_STATUSES)[number];

// Statuses that entitle a user to their paid plan's cap. Anything else falls
// back to STARTER.
export const ENTITLED_STATUSES: SubStatus[] = ["TRIALING", "ACTIVE", "PAST_DUE"];

export const STREAM_KINDS = [
  "YOUTUBE",
  "FACEBOOK",
  "HLS",
  "GENERIC_IFRAME",
] as const;
export type StreamKind = (typeof STREAM_KINDS)[number];

export const USAGE_KINDS = [
  "WORKSPACE_SAVE",
  "STREAM_ADD",
  "PLAYER_START",
  "LOGIN",
  "SIGNUP",
] as const;
export type UsageKind = (typeof USAGE_KINDS)[number];

export const ADMIN_ACTION_TYPES = [
  "BLOCK_USER",
  "UNBLOCK_USER",
  "TIER_OVERRIDE_SET",
  "TIER_OVERRIDE_CLEAR",
] as const;
export type AdminActionType = (typeof ADMIN_ACTION_TYPES)[number];

// Plan catalog — the canonical caps + pricing. Seeded into the DB and used as
// a fallback when a Plan row is missing. streamCap = -1 means unlimited.
export interface PlanDef {
  tier: PlanTier;
  name: string;
  streamCap: number;
  monthlyCents: number;
  priceEnvVar?: string; // env holding the Stripe price id
  blurb: string;
  features: string[];
}

export const PLAN_CATALOG: Record<PlanTier, PlanDef> = {
  STARTER: {
    tier: "STARTER",
    name: "Starter",
    streamCap: 5,
    monthlyCents: 0,
    blurb: "For trying LiveBook and small personal walls.",
    features: ["Up to 5 concurrent streams", "1 saved workspace", "YouTube, Facebook & HLS"],
  },
  PRO: {
    tier: "PRO",
    name: "Pro",
    streamCap: 50,
    monthlyCents: 2900,
    priceEnvVar: "STRIPE_PRICE_PRO",
    blurb: "For power users and monitoring rooms.",
    features: [
      "Up to 50 concurrent streams",
      "Unlimited saved workspaces",
      "Priority embed resolution",
      "Usage analytics",
    ],
  },
  ENTERPRISE: {
    tier: "ENTERPRISE",
    name: "Enterprise",
    streamCap: -1,
    monthlyCents: 9900,
    priceEnvVar: "STRIPE_PRICE_ENTERPRISE",
    blurb: "For broadcast operations centers.",
    features: [
      "Unlimited concurrent streams",
      "Unlimited workspaces",
      "SSO / OAuth",
      "Dedicated support",
    ],
  },
};

export const DEFAULT_TIER: PlanTier = "STARTER";

export function isUnlimited(cap: number): boolean {
  return cap < 0;
}

export function formatCap(cap: number): string {
  return isUnlimited(cap) ? "∞" : String(cap);
}
