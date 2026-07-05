import { getPlatformMetrics } from "@/lib/metrics";

export default async function AdminMetricsPage() {
  const m = await getPlatformMetrics();

  const cards = [
    {
      label: "Monthly Recurring Revenue",
      value: `$${(m.mrrCents / 100).toLocaleString()}`,
      sub: `${m.activeSubscribers} paying subscriber(s)`,
      accent: "text-white",
    },
    {
      label: "Total Streams",
      value: m.totalStreams.toLocaleString(),
      sub: `across ${m.totalWorkspaces} workspace(s)`,
      accent: "text-indigo-400",
    },
    {
      label: "Active Players (24h)",
      value: m.activePlayers.toLocaleString(),
      sub: "distinct users deploying streams",
      accent: "text-emerald-400",
    },
    {
      label: "Total Users",
      value: m.totalUsers.toLocaleString(),
      sub: `${m.newSignups7d} new in last 7 days`,
      accent: "text-purple-400",
    },
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
      <div className="text-xs text-slate-400 font-mono">
        All figures below are computed live from the database — no simulated telemetry.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="saas-card rounded-xl p-4">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              {c.label}
            </span>
            <h3 className={`text-2xl font-bold mt-1 ${c.accent}`}>{c.value}</h3>
            <div className="text-[10px] text-slate-500 font-mono mt-2">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="saas-card rounded-2xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
          Paying subscribers by tier
        </h3>
        {m.subscribersByTier.length === 0 ? (
          <p className="text-xs text-slate-500 font-mono">No paying subscribers yet.</p>
        ) : (
          <div className="space-y-2">
            {m.subscribersByTier.map((t) => (
              <div key={t.tier} className="flex items-center justify-between text-xs">
                <span className="font-mono text-slate-300">{t.tier}</span>
                <span className="font-bold text-indigo-400">{t.count}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
