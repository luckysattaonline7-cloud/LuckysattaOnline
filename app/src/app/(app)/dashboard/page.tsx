import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { getEntitlement } from "@/lib/entitlements";
import { prisma } from "@/lib/db";
import { PLAN_CATALOG, formatCap } from "@/lib/constants";
import { CreateWorkspaceButton } from "./CreateWorkspaceButton";

export default async function DashboardPage() {
  const user = await requireUser();
  const ent = await getEntitlement(user.id);

  const workspaces = await prisma.workspace.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { streams: true } } },
  });

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-6 border-b border-white/5 bg-[#090d16]/80 backdrop-blur flex items-center justify-between sticky top-0 z-40">
        <h1 className="text-base font-bold text-white tracking-tight">Your video walls</h1>
        <CreateWorkspaceButton />
      </header>

      <div className="p-6 md:p-8 max-w-6xl w-full mx-auto space-y-6">
        <div className="text-xs text-slate-400 font-mono">
          Plan: <span className="text-amber-400 font-bold">{PLAN_CATALOG[ent.tier].name}</span>{" "}
          · Stream cap: <span className="text-indigo-300">{formatCap(ent.streamCap)}</span>
          {ent.source === "override" && (
            <span className="text-purple-400"> · admin override</span>
          )}
        </div>

        {workspaces.length === 0 ? (
          <div className="border border-dashed border-white/5 rounded-2xl p-16 text-center text-slate-500">
            <p className="text-sm mb-4">No walls yet.</p>
            <CreateWorkspaceButton />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {workspaces.map((ws) => (
              <Link
                key={ws.id}
                href={`/workspace/${ws.id}`}
                className="saas-card rounded-2xl p-5 block group"
              >
                <div className="flex items-start justify-between">
                  <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {ws.name}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-900/60 px-2 py-0.5 rounded">
                    {ws._count.streams} streams
                  </span>
                </div>
                <p className="text-[10px] font-mono text-slate-600 mt-3">
                  Updated {ws.updatedAt.toISOString().slice(0, 16).replace("T", " ")}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
