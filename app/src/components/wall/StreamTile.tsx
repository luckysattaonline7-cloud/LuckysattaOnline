"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { removeStream } from "@/server/actions/workspace";

// HLS player is client-only.
const HlsPlayer = dynamic(
  () => import("@/components/wall/HlsPlayer").then((m) => m.HlsPlayer),
  { ssr: false }
);

export interface StreamData {
  id: string;
  kind: string;
  sourceUrl: string;
  embedUrl: string;
  title: string | null;
}

const KIND_LABEL: Record<string, string> = {
  YOUTUBE: "YouTube",
  FACEBOOK: "Facebook",
  HLS: "HLS",
  GENERIC_IFRAME: "Embed",
};

export function StreamTile({ stream }: { stream: StreamData }) {
  const [pending, startTransition] = useTransition();
  const [removed, setRemoved] = useState(false);

  if (removed) return null;

  function onRemove() {
    startTransition(async () => {
      const res = await removeStream(stream.id);
      if (res.ok) setRemoved(true);
    });
  }

  return (
    <div className="saas-card rounded-xl overflow-hidden border border-white/5 group relative shadow-md">
      <div className="relative pt-[56.25%] bg-black">
        {stream.kind === "HLS" ? (
          <HlsPlayer src={stream.embedUrl} />
        ) : (
          <iframe
            className="absolute inset-0 w-full h-full"
            src={stream.embedUrl}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>
      <div className="p-2.5 bg-slate-950/90 border-t border-white/5 flex justify-between items-center font-mono text-[10px]">
        <span className="text-indigo-400 truncate max-w-[70%]">
          <span className="text-slate-500">[{KIND_LABEL[stream.kind] ?? stream.kind}]</span>{" "}
          {stream.title ?? stream.sourceUrl}
        </span>
        <button
          onClick={onRemove}
          disabled={pending}
          className="text-slate-500 hover:text-red-400 p-1 transition-colors disabled:opacity-50"
          title="Remove stream"
        >
          {pending ? "…" : "✕"}
        </button>
      </div>
    </div>
  );
}
