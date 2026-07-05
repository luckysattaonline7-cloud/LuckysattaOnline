import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow remote avatar images from OAuth providers.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
