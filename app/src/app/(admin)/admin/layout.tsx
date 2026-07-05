import Link from "next/link";
import { requireAdmin } from "@/lib/authz";
import { SignOutButton } from "@/components/SignOutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-[#070a12] flex flex-col">
      <header className="border-b border-white/5 bg-[#0b0f19] px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
          <h1 className="text-sm font-extrabold tracking-wider uppercase text-white">
            Central Registry //{" "}
            <span className="text-emerald-400">Super-Admin</span>
          </h1>
        </div>
        <nav className="flex items-center gap-2">
          <Link
            href="/admin"
            className="text-xs bg-slate-900 text-slate-300 hover:bg-slate-800 px-3 py-2 border border-white/5 rounded-xl font-bold uppercase tracking-wider"
          >
            Metrics
          </Link>
          <Link
            href="/admin/tenants"
            className="text-xs bg-slate-900 text-slate-300 hover:bg-slate-800 px-3 py-2 border border-white/5 rounded-xl font-bold uppercase tracking-wider"
          >
            Tenants
          </Link>
          <Link
            href="/dashboard"
            className="text-xs bg-slate-900 text-slate-300 hover:bg-slate-800 px-3 py-2 border border-white/5 rounded-xl font-bold uppercase tracking-wider"
          >
            ← Workspace
          </Link>
          <SignOutButton
            className="text-xs bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white px-3 py-2 rounded-xl font-bold uppercase tracking-wider transition-all"
            label="Exit"
          />
        </nav>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
