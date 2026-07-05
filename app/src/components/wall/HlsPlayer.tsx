"use client";

import { useEffect, useRef, useState } from "react";

/**
 * HLS (.m3u8) player. hls.js is dynamically imported so it never touches the
 * server bundle and only loads when an HLS tile actually mounts. Safari plays
 * HLS natively, so we feature-detect and skip hls.js there.
 */
export function HlsPlayer({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: import("hls.js").default | null = null;
    let cancelled = false;

    // Native HLS (Safari / iOS).
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      return;
    }

    (async () => {
      try {
        const HlsMod = (await import("hls.js")).default;
        if (cancelled) return;
        if (HlsMod.isSupported()) {
          hls = new HlsMod({ enableWorker: true, lowLatencyMode: true });
          hls.loadSource(src);
          hls.attachMedia(video);
          hls.on(HlsMod.Events.ERROR, (_e, data) => {
            if (data.fatal) setError("Stream error");
          });
        } else {
          setError("HLS not supported in this browser");
        }
      } catch {
        if (!cancelled) setError("Failed to load player");
      }
    })();

    return () => {
      cancelled = true;
      if (hls) hls.destroy();
    };
  }, [src]);

  if (error) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black text-red-400 text-xs font-mono">
        {error}
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      className="absolute inset-0 w-full h-full object-contain bg-black"
      autoPlay
      muted
      controls
      playsInline
    />
  );
}
