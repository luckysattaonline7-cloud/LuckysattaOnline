"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addStreams } from "@/server/actions/workspace";

export function AddStreamForm({
  workspaceId,
  cap,
  currentCount,
}: {
  workspaceId: string;
  cap: number; // -1 = unlimited
  currentCount: number;
}) {
  const router = useRouter();
  const [raw, setRaw] = useState("");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ text: string; kind: "ok" | "err" } | null>(
    null
  );

  const unlimited = cap < 0;
  const remaining = unlimited ? Infinity : cap - currentCount;

  function onDeploy() {
    setMessage(null);
    startTransition(async () => {
      const res = await addStreams(workspaceId, raw);
      if (res.ok) {
        setRaw("");
        setMessage({
          text: res.error
            ? `Added ${res.data?.added ?? 0}. ${res.error}`
            : `Added ${res.data?.added ?? 0} stream(s).`,
          kind: "ok",
        });
        router.refresh();
      } else {
        setMessage({ text: res.error ?? "Failed to add streams.", kind: "err" });
        router.refresh(); // refresh cap display in case override changed
      }
    });
  }

  return (
    <div className="saas-card rounded-2xl p-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-bold tracking-wider text-slate-200 uppercase">
          Ingest live media links
        </h3>
        <span className="text-[10px] font-mono text-slate-500">
          {currentCount} / {unlimited ? "∞" : cap} used
        </span>
      </div>
      <p className="text-xs text-slate-400 mb-4">
        Paste video URLs (YouTube, Facebook, .m3u8 HLS, or any embeddable link).
        Separate multiple with new lines or commas.
      </p>

      <textarea
        rows={4}
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder={"https://www.youtube.com/watch?v=VIDEO_ID\nhttps://cdn.example.com/live/stream.m3u8"}
        className="input-dark font-mono text-xs text-indigo-200 mb-4"
      />

      {message && (
        <div
          className={`text-xs rounded-lg px-3 py-2 mb-4 border ${
            message.kind === "ok"
              ? "text-emerald-300 bg-emerald-500/10 border-emerald-500/20"
              : "text-red-300 bg-red-500/10 border-red-500/20"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex flex-wrap gap-3 items-center">
        <button
          onClick={onDeploy}
          disabled={pending || raw.trim().length === 0}
          className="btn-brand text-xs font-bold uppercase tracking-wider px-5 py-3 disabled:opacity-50"
        >
          {pending ? "Deploying…" : "Deploy to grid"}
        </button>
        {!unlimited && remaining <= 0 && (
          <span className="text-[10px] font-mono text-amber-400">
            Cap reached — upgrade to add more.
          </span>
        )}
      </div>
    </div>
  );
}
