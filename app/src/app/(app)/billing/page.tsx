import { requireUser } from "@/lib/authz";
import { getEntitlement } from "@/lib/entitlements";
import { stripeEnabled } from "@/lib/stripe";
import { PLAN_CATALOG, PLAN_TIERS, formatCap, type PlanTier } from "@/lib/constants";
import { BillingButtons } from "./BillingButtons";

export default async function BillingPage() {
  const user = await requireUser();
  const ent = await getEntitlement(user.id);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-6 border-b border-white/5 bg-[#090d16]/80 backdrop-blur sticky top-0 z-40">
        <h1 className="text-base font-bold text-white tracking-tight">Billing & Plan</h1>
      </header>

      <div className="p-6 md:p-8 max-w-5xl w-full mx-auto space-y-6">
        {!stripeEnabled && (
          <div className="saas-card rounded-xl p-4 border-l-4 border-amber-500 text-xs text-amber-200">
            <strong>Billing is in test/preview mode.</strong> Stripe keys aren&apos;t
            configured on this deployment, so checkout is disabled. Admins can still grant
            plans via the admin panel (tier override). See the README to wire up Stripe.
          </div>
        )}

        <div className="saas-card rounded-2xl p-6">
          <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
            Current plan
          </div>
          <div className="flex items-baseline gap-3 mt-1">
            <h2 className="text-2xl font-bold text-amber-400">
              {PLAN_CATALOG[ent.tier].name}
            </h2>
            <span className="text-xs font-mono text-slate-400">
              {formatCap(ent.streamCap)} streams
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono">
            Source: {ent.source}
            {ent.status ? ` · status: ${ent.status.toLowerCase()}` : ""}
          </p>
          {stripeEnabled && ent.source === "subscription" && (
            <div className="mt-4">
              <BillingButtons mode="portal" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLAN_TIERS.map((tier) => (
            <PlanCard
              key={tier}
              tier={tier}
              current={ent.tier === tier}
              stripeEnabled={stripeEnabled}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PlanCard({
  tier,
  current,
  stripeEnabled,
}: {
  tier: PlanTier;
  current: boolean;
  stripeEnabled: boolean;
}) {
  const def = PLAN_CATALOG[tier];
  const price = def.monthlyCents === 0 ? "Free" : `$${(def.monthlyCents / 100).toFixed(0)}/mo`;

  return (
    <div
      className={`saas-card rounded-2xl p-6 flex flex-col ${
        current ? "border-indigo-500/40 shadow-brand" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">{def.name}</h3>
        {current && (
          <span className="text-[9px] font-bold uppercase text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
            Current
          </span>
        )}
      </div>
      <div className="text-2xl font-extrabold text-white mt-2">{price}</div>
      <p className="text-[11px] text-slate-400 mt-1">{def.blurb}</p>
      <ul className="mt-4 space-y-1.5 flex-1">
        {def.features.map((f) => (
          <li key={f} className="text-[11px] text-slate-300 flex items-start gap-2">
            <span className="text-emerald-400 mt-0.5">✓</span> {f}
          </li>
        ))}
      </ul>
      <div className="mt-5">
        {def.monthlyCents === 0 ? (
          <div className="text-center text-[10px] font-mono text-slate-500 py-2.5">
            Default plan
          </div>
        ) : current ? (
          <div className="text-center text-[10px] font-mono text-indigo-400 py-2.5">
            Active
          </div>
        ) : (
          <BillingButtons
            mode="checkout"
            tier={tier}
            disabled={!stripeEnabled}
          />
        )}
      </div>
    </div>
  );
}
