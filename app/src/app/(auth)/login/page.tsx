import { Suspense } from "react";
import Link from "next/link";
import { oauthEnabled } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#060910]">
      <div className="w-full max-w-md p-8 rounded-2xl saas-card bg-slate-950/80 relative">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-indigo-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-600/20 mb-3.5 text-xl">
            <i className="fa-solid fa-tower-broadcast" />▶
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Live<span className="text-indigo-400">Book</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1.5">Sign in to your workspace</p>
        </div>

        <Suspense fallback={<div className="text-center text-slate-500 text-sm">Loading…</div>}>
          <LoginForm oauth={oauthEnabled} />
        </Suspense>

        <p className="text-center text-xs text-slate-500 mt-6">
          No account?{" "}
          <Link href="/signup" className="text-indigo-400 hover:text-indigo-300 font-semibold">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
