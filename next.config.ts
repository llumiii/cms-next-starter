import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
    serverActions: {bodySizeLimit: '20mb'},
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
  allowedDevOrigins: ["127.0.0.1", "192.167.89.105"],
  async headers() {
    const isProd = process.env.NODE_ENV === "production";

    const buildCsp = (frameAncestors: string) =>
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https://*.google.com https://*.gstatic.com https://*.googleapis.com",
        "font-src 'self' data:",
        "connect-src 'self'",
        "frame-src 'self' https://www.google.com",
        `frame-ancestors ${frameAncestors}`,
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
        // Hanya upgrade ke HTTPS di production agar akses HTTP via IP LAN saat dev (di HP) tidak rusak
        ...(isProd ? ["upgrade-insecure-requests"] : []),
      ].join("; ");

    const common = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ...(isProd
        ? [
            {
              key: "Strict-Transport-Security",
              value: "max-age=63072000; includeSubDomains; preload",
            },
          ]
        : []),
    ];

    return [
      {
        source: "/:path*",
        headers: [
          ...common,
          { key: "Content-Security-Policy", value: buildCsp("'none'") },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        source: "/uploads/:path*",
        headers: [
          { key: "Content-Security-Policy", value: buildCsp("'self'") },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
