import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
        port: "",
      },
    ],
    qualities: [65, 75, 85, 100],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 414, 640, 750, 828, 1080, 1200, 1536],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 604800,
  },
  reactCompiler: true,
  experimental: {
    staleTimes: {
      dynamic: 60,
      static: 600,
    },
  },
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
