import { describe, it, expect } from "vitest";
import { resolveEmbed, extractYouTubeId, parseUrlList } from "./resolver";

describe("extractYouTubeId", () => {
  it("parses watch?v= URLs", () => {
    expect(extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
  });
  it("parses youtu.be short links", () => {
    expect(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });
  it("parses /shorts/ links", () => {
    expect(extractYouTubeId("https://youtube.com/shorts/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
  });
  it("parses /embed/ and /live/ links", () => {
    expect(extractYouTubeId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
    expect(extractYouTubeId("https://www.youtube.com/live/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
  });
  it("parses extra query params", () => {
    expect(
      extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&list=abc")
    ).toBe("dQw4w9WgXcQ");
  });
  it("returns null for non-YouTube", () => {
    expect(extractYouTubeId("https://example.com/video")).toBeNull();
  });
});

describe("resolveEmbed - YouTube", () => {
  it("resolves to nocookie embed with the id", () => {
    const r = resolveEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.kind).toBe("YOUTUBE");
      expect(r.embedUrl).toContain("youtube-nocookie.com/embed/dQw4w9WgXcQ");
      expect(r.embedUrl).toContain("playlist=dQw4w9WgXcQ"); // loop
      expect(r.embedUrl).toContain("mute=1");
    }
  });
  it("errors on a YouTube host without a valid id", () => {
    const r = resolveEmbed("https://www.youtube.com/feed/subscriptions");
    expect(r.ok).toBe(false);
  });
});

describe("resolveEmbed - Facebook", () => {
  it("wraps in plugin endpoint", () => {
    const r = resolveEmbed("https://facebook.com/watch/live/?v=12345");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.kind).toBe("FACEBOOK");
      expect(r.embedUrl).toContain("plugins/video.php");
      expect(r.embedUrl).toContain(encodeURIComponent("https://facebook.com"));
    }
  });
  it("handles fb.watch short links", () => {
    const r = resolveEmbed("https://fb.watch/abc123/");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.kind).toBe("FACEBOOK");
  });
});

describe("resolveEmbed - HLS", () => {
  it("flags .m3u8 as HLS with a manifest url", () => {
    const r = resolveEmbed("https://cdn.example.com/live/stream.m3u8");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.kind).toBe("HLS");
      expect(r.manifestUrl).toBe("https://cdn.example.com/live/stream.m3u8");
    }
  });
  it("handles .m3u8 with query strings", () => {
    const r = resolveEmbed("https://cdn.example.com/live/stream.m3u8?token=xyz");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.kind).toBe("HLS");
  });
});

describe("resolveEmbed - generic + errors", () => {
  it("accepts a full https URL as generic iframe", () => {
    const r = resolveEmbed("https://example.com/embed/player");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.kind).toBe("GENERIC_IFRAME");
  });
  it("rejects empty input", () => {
    expect(resolveEmbed("").ok).toBe(false);
    expect(resolveEmbed("   ").ok).toBe(false);
  });
  it("rejects bare non-URL text (no silent rickroll)", () => {
    const r = resolveEmbed("just some text");
    expect(r.ok).toBe(false);
  });
});

describe("parseUrlList", () => {
  it("splits on newlines and commas and trims", () => {
    const list = parseUrlList("a\nb , c\n\n  d ");
    expect(list).toEqual(["a", "b", "c", "d"]);
  });
  it("returns [] for blank", () => {
    expect(parseUrlList("  \n , ")).toEqual([]);
  });
});
