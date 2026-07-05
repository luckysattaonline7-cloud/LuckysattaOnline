import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { getEntitlement } from "@/lib/entitlements";
import { PLAN_CATALOG, formatCap } from "@/lib/constants";
import { SignOutButton } from "@/components/SignOutButton";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const ent = await getEntitlement(user.id);
  const planName = PLAN_CATALOG[ent.tier].name;

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-panel border-b md:border-b-0 md:border-r border-white/5 flex md:flex-col justify-between p-5 shrink-0">
        <div className="space-y-6 w-full">
          <div className="flex items-center space-x-3 px-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
            <span className="font-bold text-xs uppercase tracking-wider text-slate-400">
              LiveBook Workspace
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/40 border border-white/5 space-y-2.5">
            <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
              Plan
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wide">
                {planName}
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                {formatCap(ent.streamCap)} cap
              </span>
            </div>
            {ent.source === "override" && (
              <div className="text-[9px] font-mono text-purple-400">
                admin override active
              </div>
            )}
            <Link
              href="/billing"
              className="block text-center text-[10px] font-bold uppercase tracking-wider text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 rounded-lg py-1.5 mt-1"
            >
              Manage plan
            </Link>
          </div>

          <nav className="space-y-1">
            <NavLink href="/dashboard" label="Workspaces" />
            <NavLink href="/billing" label="Billing & Plan" />
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-emerald-400 hover:bg-emerald-500/5 transition-all text-xs uppercase tracking-wider font-bold flex items-center"
              >
                Admin panel
              </Link>
            )}
          </nav>
        </div>

        <div className="hidden md:block space-y-2">
          <div className="text-[10px] font-mono text-slate-600 px-1 truncate">
            {user.email}
          </div>
          <SignOutButton
            className="w-full py-2.5 rounded-xl bg-slate-900/60 border border-white/5 text-slate-400 hover:text-red-400 hover:border-red-500/10 text-xs font-semibold transition-all uppercase tracking-wider"
            label="Exit session"
          />
        </div>
      </aside>

      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="w-full text-left px-3.5 py-2.5 rounded-xl text-slate-300 hover:text-indigo-400 hover:bg-indigo-600/10 transition-all text-xs uppercase tracking-wider font-bold flex items-center"
    >
      {label}
    </Link>
  );
}
