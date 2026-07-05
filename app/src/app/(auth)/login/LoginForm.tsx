"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export function LoginForm({
  oauth,
}: {
  oauth: { google: boolean; github: boolean };
}) {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("client-node-09@livebook.pro");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid credentials, or this account is blocked.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {(oauth.google || oauth.github) && (
        <div className="space-y-2.5">
          {oauth.google && (
            <button
              onClick={() => signIn("google", { callbackUrl })}
              className="w-full py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100 transition-all"
            >
              Continue with Google
            </button>
          )}
          {oauth.github && (
            <button
              onClick={() => signIn("github", { callbackUrl })}
              className="w-full py-2.5 rounded-xl bg-slate-800 text-white text-sm font-semibold hover:bg-slate-700 transition-all border border-white/10"
            >
              Continue with GitHub
            </button>
          )}
          <div className="flex items-center gap-3 py-1">
            <div className="h-px bg-white/10 flex-1" />
            <span className="text-[10px] uppercase tracking-wider text-slate-600">or</span>
            <div className="h-px bg-white/10 flex-1" />
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label-mini">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-dark font-mono text-indigo-200 text-xs"
            required
          />
        </div>
        <div>
          <label className="label-mini">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-dark font-mono text-indigo-200 text-xs"
            required
          />
        </div>

        {error && (
          <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-brand w-full py-3.5 text-xs uppercase tracking-wider disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="text-[10px] text-slate-600 text-center font-mono leading-relaxed">
        Demo: client-node-09@livebook.pro / demo1234
        <br />
        Admin: admin@livebook.pro / admin1234
      </p>
    </div>
  );
}
