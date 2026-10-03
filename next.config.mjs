/** @type {import('next').NextConfig} */

// Content Security Policy.
//
// `script-src` needs 'unsafe-inline': the App Router injects inline bootstrap
// and flight-data scripts on every page. The correct fix is per-request nonces,
// which requires generating one in middleware and threading it through — worth
// doing before a public launch, but it is a real change rather than a config
// line, so the limitation is stated here instead of pretending otherwise.
//
// Everything else is locked down: no plugins, no framing (clickjacking a
// ballot is a real attack on a voting platform), no base-tag injection, and
// form submissions may only target this origin.
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  // 'unsafe-eval' is dev-only (React Refresh needs it); production drops it.
  process.env.NODE_ENV === "development"
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'",
  // The Vocdoni SaaS API is called server-side only, so the browser never
  // needs to reach it directly.
  "connect-src 'self'",
  "upgrade-insecure-requests",
].join("; ")

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  // Two years, preload-eligible. Only sent over HTTPS by browsers, so it is
  // inert during local development.
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
]

const nextConfig = {
  images: {
    unoptimized: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Type errors used to be ignored at build time, which is how a claim of
  // "0 type errors" survived without anyone ever running tsc. The tree is
  // clean under `strict`, so the guard costs nothing and stops the next drift
  // from shipping silently.
  typescript: {
    ignoreBuildErrors: false,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // A ballot receipt or census response must never sit in a shared cache.
        source: "/api/:path*",
        headers: [
          ...securityHeaders,
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ]
  },
}

export default nextConfig
