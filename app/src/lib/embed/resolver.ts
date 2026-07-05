import type { StreamKind } from "@/lib/constants";

// ---------------------------------------------------------------------------
// Embed resolver — ported and hardened from the original mock's
// `generateUniversalTargetEmbedStreamUrl`. Pure, deterministic, unit-tested.
//
// Turns a raw pasted URL into a safe, embeddable player URL + a classification.
// The original silently rickrolled unknown inputs (dQw4w9WgXcQ); we instead
// return a typed error so the UI can tell the user what went wrong.
// ---------------------------------------------------------------------------

export interface ResolvedEmbed {
  ok: true;
  kind: StreamKind;
  embedUrl: string;
  /** For HLS we render our own player, so the raw manifest URL is exposed. */
  manifestUrl?: string;
}

export interface ResolveError {
  ok: false;
  error: string;
}

export type ResolveResult = ResolvedEmbed | ResolveError;

const YT_ID = /^[a-zA-Z0-9_-]{11}$/;

/** Extract an 11-char YouTube video id from any common YouTube URL form. */
export function extractYouTubeId(raw: string): string | null {
  const url = raw.trim();

  // youtu.be/<id>
  const short = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (short) return short[1];

  // /shorts/<id>, /embed/<id>, /v/<id>, /live/<id>
  const path = url.match(/\/(?:shorts|embed|v|live)\/([a-zA-Z0-9_-]{11})/);
  if (path) return path[1];

  // watch?v=<id> or &v=<id>
  const query = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (query) return query[1];

  // Bare id
  if (YT_ID.test(url)) return url;

  return null;
}

function isYouTube(url: string): boolean {
  // Host preceded by start, "/" (as in //host) or "." (as in www.host).
  return /(?:^|[./])youtube\.com|youtu\.be/i.test(url);
}

function isFacebook(url: string): boolean {
  return /(?:^|[./])facebook\.com|fb\.watch/i.test(url);
}

function isHls(url: string): boolean {
  // Strip query string before checking extension.
  const path = url.split(/[?#]/)[0];
  return /\.m3u8$/i.test(path);
}

function hasHttpProtocol(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/**
 * Resolve a raw URL into an embeddable player target.
 *
 * Autoplay is muted by default (browsers block unmuted autoplay). YouTube gets
 * a single-video loop; Facebook uses the official plugin endpoint; .m3u8 is
 * flagged HLS so the React player can attach hls.js.
 */
export function resolveEmbed(rawUrl: string): ResolveResult {
  const url = (rawUrl ?? "").trim();
  if (!url) return { ok: false, error: "Empty URL." };

  // --- YouTube ---
  if (isYouTube(url)) {
    const id = extractYouTubeId(url);
    if (!id) {
      return { ok: false, error: "Could not find a valid YouTube video id." };
    }
    const params = new URLSearchParams({
      autoplay: "1",
      mute: "1",
      loop: "1",
      playlist: id, // required for single-video loop
      rel: "0",
      modestbranding: "1",
    });
    return {
      ok: true,
      kind: "YOUTUBE",
      // Privacy-enhanced domain: no cookies until the user plays.
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`,
    };
  }

  // --- Facebook ---
  if (isFacebook(url)) {
    const params = new URLSearchParams({
      href: url,
      show_text: "0",
      autoplay: "1",
      mute: "1",
    });
    return {
      ok: true,
      kind: "FACEBOOK",
      embedUrl: `https://www.facebook.com/plugins/video.php?${params.toString()}`,
    };
  }

  // --- HLS (.m3u8) ---
  if (isHls(url)) {
    if (!hasHttpProtocol(url)) {
      return { ok: false, error: "HLS manifest must be an http(s) URL." };
    }
    return { ok: true, kind: "HLS", embedUrl: url, manifestUrl: url };
  }

  // --- Generic iframe (only allow explicit http(s) URLs) ---
  if (hasHttpProtocol(url)) {
    // Reject obvious non-embeddable pages? We can't know for sure, but we can
    // at least require a well-formed URL.
    try {
      // eslint-disable-next-line no-new
      new URL(url);
    } catch {
      return { ok: false, error: "Malformed URL." };
    }
    return { ok: true, kind: "GENERIC_IFRAME", embedUrl: url };
  }

  return {
    ok: false,
    error: "Unrecognized URL. Provide a YouTube, Facebook, .m3u8 (HLS), or full https:// link.",
  };
}

/** Parse a textarea blob of URLs separated by newlines or commas. */
export function parseUrlList(raw: string): string[] {
  return raw
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
