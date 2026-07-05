"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setUserBlocked, setTierOverride } from "@/server/actions/admin";
import { PLAN_TIERS, type PlanTier } from "@/lib/constants";

export interface TenantRow {
  id: string;
  email: string;
  name: string | null;
  role: string;
  isBlocked: boolean;
  tierOverride: string | null;
  subscriptionTier: string;
  subscriptionStatus: string | null;
  effectiveTier: string;
  effectiveCap: string;
  effectivePlanName: string;
  streamCount: number;
  workspaceCount: number;
}

export function TenantTable({ rows }: { rows: TenantRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggleBlock(row: TenantRow) {
    startTransition(async () => {
      const res = await setUserBlocked(row.id, !row.isBlocked);
      if (!res.ok) alert(res.error);
      router.refresh();
    });
  }

  function changeOverride(row: TenantRow, value: string) {
    const tier = value === "NONE" ? null : (value as PlanTier);
    startTransition(async () => {
      const res = await setTierOverride(row.id, tier);
      if (!res.ok) alert(res.error);
      router.refresh();
    });
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left font-mono text-xs border-collapse">
        <thead>
          <tr className="text-slate-500 uppercase text-[10px] font-sans border-b border-white/5">
            <th className="pb-3 pr-4">Tenant</th>
            <th className="pb-3 pr-4">Subscription</th>
            <th className="pb-3 pr-4">Effective plan</th>
            <th className="pb-3 pr-4">Usage</th>
            <th className="pb-3 pr-4">Status</th>
            <th className="pb-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5 text-slate-300">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="py-4 pr-4">
                <div className="font-bold text-indigo-400">{row.email}</div>
                <div className="text-[10px] text-slate-600">
                  {row.name ?? "—"} · {row.role}
                </div>
              </td>
              <td className="py-4 pr-4">
                <span className="text-slate-300">{row.subscriptionTier}</span>
                <div className="text-[10px] text-slate-600">
                  {row.subscriptionStatus?.toLowerCase() ?? "none"}
                </div>
              </td>
              <td className="py-4 pr-4">
                <span
                  className={`font-bold ${
                    row.tierOverride ? "text-purple-400" : "text-white"
                  }`}
                >
                  {row.effectivePlanName}
                </span>
                <div className="text-[10px] text-slate-600">
                  cap {row.effectiveCap}
                  {row.tierOverride ? " · override" : ""}
                </div>
              </td>
              <td className="py-4 pr-4 text-slate-400">
                {row.streamCount} streams
                <div className="text-[10px] text-slate-600">
                  {row.workspaceCount} walls
                </div>
              </td>
              <td className="py-4 pr-4">
                {row.isBlocked ? (
                  <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded text-[10px] font-bold">
                    BLOCKED
                  </span>
                ) : (
                  <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded text-[10px]">
                    Active
                  </span>
                )}
              </td>
              <td className="py-4 text-right space-x-2 whitespace-nowrap">
                <select
                  value={row.tierOverride ?? "NONE"}
                  onChange={(e) => changeOverride(row, e.target.value)}
                  disabled={pending}
                  className="bg-slate-900 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-amber-400 focus:outline-none focus:border-amber-500"
                  title="Admin tier override"
                >
                  <option value="NONE">No override</option>
                  {PLAN_TIERS.map((t) => (
                    <option key={t} value={t}>
                      Force {t}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => toggleBlock(row)}
                  disabled={pending}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all border ${
                    row.isBlocked
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-black"
                      : "bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white"
                  }`}
                >
                  {row.isBlocked ? "Unblock" : "Block"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
