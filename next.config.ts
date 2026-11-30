import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow opening the dev server from the LAN IP (e.g. http://192.168.0.108:3008)
  allowedDevOrigins: ["192.168.0.108", "192.168.*.*"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
