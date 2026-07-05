# LiveBook — Multi-Stream Video Wall SaaS

A production-shaped rebuild of the original `LiveBook OS v3.5` mock. The mock
*looked* like a SaaS but everything except the video grid was theater — the
"auth gate" toggled a hidden `<div>`, tiers were JavaScript variables, the
paywall mutated a number, and the admin panel's CPU/bandwidth/MRR were
`Math.random()`. This is the real version.

Built with **Next.js 15 (App Router) + TypeScript + Prisma + NextAuth v5 + Stripe**.

## What is actually real now

| Capability | Implementation |
|---|---|
| **Auth** | NextAuth v5 — email+password (bcrypt) *and* Google/GitHub OAuth. Real sessions. |
| **Roles** | `CUSTOMER` / `ADMIN`, enforced server-side (`src/lib/authz.ts`). |
| **Tier limits** | Server-enforced stream caps (`assertStreamCap` in `src/lib/enforce.ts`), called on every mutation. The client limit is cosmetic; the server is authoritative. |
| **Persistence** | Workspaces & streams saved in the DB per user (Prisma). |
| **Billing** | Stripe Checkout + Billing Portal + webhook that syncs subscription state → plan caps. |
| **Admin** | Real dashboard over DB data: block/unblock users, override tiers, audited actions, live MRR/usage metrics. |
| **Video wall** | Responsive grid; embed resolver for YouTube/Facebook/HLS/generic (unit-tested); `hls.js` for real `.m3u8`. |

### What is honestly *not* real (and why)
Embeds stream **directly from the provider to the browser** — there is no
server-side transcoding. So the mock's "Transcoder CPU load" and "Bandwidth
egress" cannot be real without real media infrastructure. They were **deleted**
and replaced with metrics that are genuinely true: MRR, paying subscribers,
total streams/workspaces, active players (last 24h), and new signups.

## Quick start (fully local, no external accounts)

```bash
cd app
npm install
cp .env.example .env.local        # defaults work as-is for local dev
npx prisma migrate dev            # creates SQLite dev.db + schema
npm run seed                      # plans + demo users
npm run dev                       # http://localhost:3000
```

> The Prisma CLI reads `.env`; Next.js reads `.env.local`. Both ship with
> `DATABASE_URL="file:./dev.db"`. Keep them in sync.

### Seeded logins
| Role | Email | Password | Plan |
|---|---|---|---|
| Admin | `admin@livebook.pro` | `admin1234` | — |
| Customer (demo) | `client-node-09@livebook.pro` | `demo1234` | Pro (50) |
| Customer (free) | `starter-user@example.com` | `free1234` | Starter (5) |

## Try the real behavior

1. Sign in as the **Starter** user → open a wall → paste 6+ YouTube links.
   The 6th is **rejected by the server** with an upgrade prompt (cap = 5).
2. Sign in as **admin** → `/admin/tenants` → set a **tier override** to `PRO`
   on the starter user → they can now add up to 50. Every action is audited.
3. Admin → **Block** a user → their next request bounces to `/blocked` and they
   can no longer log in.
4. `/admin` shows **real** MRR and usage — no random numbers.

## Tests & checks

```bash
npm run test      # vitest — embed resolver unit tests
npx tsc --noEmit  # typecheck
npm run build     # production build
```

## Architecture

```
src/
  app/
    (marketing)/            landing + pricing (public)
    (auth)/login, signup    credential + OAuth forms
    (app)/                  customer area — requireUser() + block guard
      dashboard, workspace/[id], billing
    (admin)/admin/          requireAdmin() — metrics + tenants
    api/
      auth/[...nextauth]    NextAuth handler
      signup                credential signup
      stripe/webhook        raw-body, idempotent subscription sync
  lib/
    auth.ts                 NextAuth config (Credentials + Google + GitHub)
    authz.ts                requireUser / requireAdmin / assertNotBlocked
    entitlements.ts         effective plan resolution (override > sub > default)
    enforce.ts              assertStreamCap  ← the enforcement gate
    stripe.ts               Stripe client + price↔tier maps (optional)
    metrics.ts              real platform aggregates
    embed/resolver.ts       URL → embeddable player (+ resolver.test.ts)
  server/actions/           workspace.ts, billing.ts, admin.ts
  components/wall, admin
```

**Enforcement precedence** (`entitlements.ts`): admin `tierOverride` →
active subscription plan → `STARTER` default. Re-derived server-side on every
write; the client is never trusted.

## Enabling OAuth (optional)

Create OAuth apps and set in `.env.local`:

```
AUTH_GOOGLE_ID=...      AUTH_GOOGLE_SECRET=...
AUTH_GITHUB_ID=...      AUTH_GITHUB_SECRET=...
```

Redirect URIs: `http://localhost:3000/api/auth/callback/{google|github}`.
Buttons only appear when the corresponding keys are present.

## Enabling Stripe (optional, test mode)

1. Create two recurring Prices in the Stripe dashboard (Pro, Enterprise).
2. Set env:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   NEXT_PUBLIC_STRIPE_ENABLED=true
   STRIPE_PRICE_PRO=price_...
   STRIPE_PRICE_ENTERPRISE=price_...
   ```
3. Re-run `npm run seed` to attach price IDs to plans.
4. Forward webhooks locally:
   ```
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

Without keys, the billing page shows a "not configured" banner and the rest of
the app runs normally. Admin tier overrides still grant plans without Stripe.

## Deploying to production

1. **Database:** switch `prisma/schema.prisma` datasource `provider` to
   `"postgresql"` and point `DATABASE_URL` at Neon/Supabase (use a pooled URL;
   add `directUrl` for migrations). Run `npx prisma migrate deploy`.
2. **Vercel:** import the repo, set all env vars, deploy. Set `APP_URL` /
   `NEXTAUTH_URL` to the production domain.
3. **Stripe:** add the production webhook endpoint
   `https://yourdomain/api/stripe/webhook` and use its signing secret.
4. **Embeds:** YouTube/Facebook enforce CSP on their embed endpoints — test on
   the deployed HTTPS domain, not just localhost.

## Notes / next steps

- Enum values are modeled as validated string unions (`src/lib/constants.ts`)
  so the schema is portable between SQLite (dev) and Postgres (prod).
- Drag-to-reorder tiles, workspace sharing, and per-stream mute/solo controls
  are natural follow-ups (the `Stream.position` field already exists).
