import Link from "next/link";
import { auth } from "@/lib/auth";
import { PLAN_TIERS, PLAN_CATALOG } from "@/lib/constants";

export default async function LandingPage() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-[#090d16]">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="text-lg font-extrabold tracking-tight">
          Live<span className="text-indigo-400">Book</span>
        </div>
        <div className="flex items-center gap-3">
          {session ? (
            <Link
              href="/dashboard"
              className="btn-brand text-xs font-bold uppercase tracking-wider px-4 py-2.5"
            >
              Open app
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-xs font-semibold text-slate-300 hover:text-white">
                Sign in
              </Link>
              <Link
                href="/signup"
                className="btn-brand text-xs font-bold uppercase tracking-wider px-4 py-2.5"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <header className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-b from-indigo-600/15 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <span className="text-[11px] font-mono uppercase tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
            Multi-stream video wall
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mt-6 leading-tight">
            Watch every stream
            <br />
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              on one wall.
            </span>
          </h1>
          <p className="text-sm md:text-base text-slate-400 mt-5 max-w-xl mx-auto">
            Paste YouTube, Facebook Live, and HLS links — LiveBook composes them into a
            responsive grid you can save, share, and monitor. Real accounts, real plan limits,
            real billing.
          </p>
          <div className="flex items-center justify-center gap-3 mt-8">
            <Link
              href="/signup"
              className="btn-brand text-xs font-bold uppercase tracking-wider px-6 py-3.5"
            >
              Start free — 5 streams
            </Link>
            <Link
              href="/login"
              className="text-xs font-bold uppercase tracking-wider px-6 py-3.5 rounded-xl bg-slate-900 border border-white/5 text-slate-300 hover:text-white transition-all"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {/* Pricing */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-center text-2xl font-bold mb-2">Simple, honest pricing</h2>
        <p className="text-center text-xs text-slate-500 mb-10">
          Limits are enforced on the server — no fake counters.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLAN_TIERS.map((tier) => {
            const def = PLAN_CATALOG[tier];
            const price =
              def.monthlyCents === 0 ? "Free" : `$${(def.monthlyCents / 100).toFixed(0)}`;
            const highlight = tier === "PRO";
            return (
              <div
                key={tier}
                className={`saas-card rounded-2xl p-6 flex flex-col ${
                  highlight ? "border-indigo-500/40 shadow-brand" : ""
                }`}
              >
                {highlight && (
                  <span className="text-[9px] font-bold uppercase text-indigo-400 mb-2">
                    Most popular
                  </span>
                )}
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {def.name}
                </h3>
                <div className="mt-2">
                  <span className="text-3xl font-extrabold text-white">{price}</span>
                  {def.monthlyCents > 0 && (
                    <span className="text-xs text-slate-500">/mo</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-2">{def.blurb}</p>
                <ul className="mt-4 space-y-1.5 flex-1">
                  {def.features.map((f) => (
                    <li key={f} className="text-[11px] text-slate-300 flex items-start gap-2">
                      <span className="text-emerald-400 mt-0.5">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={`mt-5 text-center text-xs font-bold uppercase tracking-wider py-2.5 rounded-xl transition-all ${
                    highlight
                      ? "btn-brand"
                      : "bg-slate-900 border border-white/5 text-slate-300 hover:text-white"
                  }`}
                >
                  Get {def.name}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10 border-t border-white/5 text-center text-[11px] text-slate-600 font-mono">
        LiveBook — a real rebuild of the video-wall concept. Streams play in your browser;
        no server-side transcoding.
      </footer>
    </div>
  );
}
