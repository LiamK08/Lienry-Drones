import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/**
 * What a page may load: this site's own files and nothing from anywhere else. Every page is static, so one policy
 * serves them all. Local development adds what its own tools use: eval, and the socket that refreshes the page.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  `connect-src 'self' blob:${dev ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Off by default too: the code a visitor's browser gets is never published with its source beside it.
  productionBrowserSourceMaps: false,
  // Every picture is encoded ahead of time (scripts/media) and served as it is, so the resizing service stays off.
  images: { unoptimized: true },
  // Local development would otherwise write its own instructions for coding agents into this repository (AGENTS.md).
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // The enquiry form's plain post (sendEnquiry) weighs no more than the route takes (MOST_BYTES).
    serverActions: { bodySizeLimit: "20kb" },
  },
  // Local development would otherwise print what a plain post holds.
  logging: { serverFunctions: false },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
