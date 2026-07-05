import Link from "next/link";
import { SignupForm } from "./SignupForm";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#060910]">
      <div className="w-full max-w-md p-8 rounded-2xl saas-card bg-slate-950/80 relative">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-gradient-to-br from-violet-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col items-center text-center mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Create your <span className="text-indigo-400">LiveBook</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1.5">
            Starts on the free Starter plan — 5 concurrent streams.
          </p>
        </div>

        <SignupForm />

        <p className="text-center text-xs text-slate-500 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
