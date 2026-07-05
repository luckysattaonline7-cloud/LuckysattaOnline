import { SignOutButton } from "@/components/SignOutButton";

export default function BlockedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#060910]">
      <div className="w-full max-w-md p-8 rounded-2xl saas-card bg-slate-950/80 text-center">
        <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400 text-lg mb-4">
          !
        </div>
        <h1 className="text-lg font-bold text-white">Account suspended</h1>
        <p className="text-sm text-slate-400 mt-2 mb-6">
          This account has been deactivated by an administrator. If you believe
          this is a mistake, contact support.
        </p>
        <SignOutButton className="btn-brand px-5 py-2.5 text-xs uppercase tracking-wider" />
      </div>
    </div>
  );
}
