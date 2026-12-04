import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Keep the fetch cache in memory only. Nothing is ever written to
    // .next/cache/fetch-cache.
    isrFlushToDisk: false,
  },
};

export default nextConfig;
