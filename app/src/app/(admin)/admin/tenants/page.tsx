import { requireAdmin } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { getEntitlement } from "@/lib/entitlements";
import { formatCap, PLAN_CATALOG } from "@/lib/constants";
import { TenantTable, type TenantRow } from "@/components/admin/TenantTable";

export default async function TenantsPage() {
  await requireAdmin();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      subscription: { include: { plan: true } },
      _count: { select: { workspaces: true } },
    },
  });

  // Resolve effective entitlement for each user (respects override + status).
  const rows: TenantRow[] = await Promise.all(
    users.map(async (u) => {
      const ent = await getEntitlement(u.id);
      const streamCount = await prisma.stream.count({
        where: { workspace: { userId: u.id } },
      });
      return {
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        isBlocked: u.isBlocked,
        tierOverride: u.tierOverride,
        subscriptionTier: u.subscription?.plan?.tier ?? "STARTER",
        subscriptionStatus: u.subscription?.status ?? null,
        effectiveTier: ent.tier,
        effectiveCap: formatCap(ent.streamCap),
        effectivePlanName: PLAN_CATALOG[ent.tier].name,
        streamCount,
        workspaceCount: u._count.workspaces,
      };
    })
  );

  const audit = await prisma.adminAction.findMany({
    orderBy: { createdAt: "desc" },
    take: 15,
    include: { actor: true, target: true },
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
      <div className="saas-card rounded-2xl p-6">
        <div className="mb-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Tenant nodes
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Block/unblock accounts or override their plan tier. Every action is audited and
            takes effect on the tenant&apos;s next request.
          </p>
        </div>
        <TenantTable rows={rows} />
      </div>

      <div className="saas-card rounded-2xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
          Recent admin actions
        </h3>
        {audit.length === 0 ? (
          <p className="text-xs text-slate-500 font-mono">No actions yet.</p>
        ) : (
          <div className="space-y-2 font-mono text-[11px]">
            {audit.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between border-b border-white/5 pb-2"
              >
                <span className="text-slate-300">
                  <span className="text-emerald-400">{a.actor.email}</span>{" "}
                  <span className="text-amber-400">{a.type}</span>{" "}
                  <span className="text-slate-500">→</span>{" "}
                  <span className="text-indigo-400">{a.target.email}</span>
                </span>
                <span className="text-slate-600">
                  {a.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
