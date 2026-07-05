"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { createWorkspace } from "@/server/actions/workspace";

export function CreateWorkspaceButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onCreate() {
    startTransition(async () => {
      const res = await createWorkspace();
      if (res.ok && res.data?.id) {
        router.push(`/workspace/${res.data.id}`);
      }
    });
  }

  return (
    <button
      onClick={onCreate}
      disabled={pending}
      className="btn-brand text-xs font-bold uppercase tracking-wider px-4 py-2.5 disabled:opacity-50"
    >
      {pending ? "Creating…" : "+ New wall"}
    </button>
  );
}
