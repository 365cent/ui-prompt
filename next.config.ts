import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    agentFeedback: true,
    optimizePackageImports: ["@phosphor-icons/react", "@cloudflare/kumo"],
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
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/data/compiled-jsx/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
          {
            key: "Netlify-CDN-Cache-Control",
            value: "public, max-age=31536000, immutable, durable",
          },
        ],
      },
      {
        source: "/data/content/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
          {
            key: "Netlify-CDN-Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=2592000, durable",
          },
        ],
      },
      {
        source: "/data/prompts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
          {
            key: "Netlify-CDN-Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=2592000, durable",
          },
        ],
      },
      {
        source: "/data/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
          {
            key: "Netlify-CDN-Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800, durable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
