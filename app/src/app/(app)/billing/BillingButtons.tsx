"use client";

import { useState, useTransition } from "react";
import { createCheckoutSession, createPortalSession } from "@/server/actions/billing";
import type { PlanTier } from "@/lib/constants";

export function BillingButtons({
  mode,
  tier,
  disabled,
}: {
  mode: "checkout" | "portal";
  tier?: PlanTier;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function go() {
    setError(null);
    startTransition(async () => {
      const res =
        mode === "checkout" && tier
          ? await createCheckoutSession(tier)
          : await createPortalSession();
      if (res.ok && res.url) {
        window.location.href = res.url;
      } else {
        setError(res.error ?? "Something went wrong.");
      }
    });
  }

  return (
    <div>
      <button
        onClick={go}
        disabled={pending || disabled}
        className="btn-brand w-full py-2.5 text-xs uppercase tracking-wider font-bold disabled:opacity-40"
      >
        {pending
          ? "Redirecting…"
          : mode === "portal"
            ? "Manage subscription"
            : disabled
              ? "Billing disabled"
              : `Upgrade to ${tier}`}
      </button>
      {error && <p className="text-[10px] text-red-400 mt-2">{error}</p>}
    </div>
  );
}
