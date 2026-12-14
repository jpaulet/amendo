import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const SUPPORTED_LOCALES = ["en", "es", "ca"]
const DEFAULT_LOCALE = "en"
const LOCALE_COOKIE = "NEXT_LOCALE"

function getPreferredLocale(request: NextRequest): string {
  // Check cookie first
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value
  if (cookieLocale && SUPPORTED_LOCALES.includes(cookieLocale)) {
    return cookieLocale
  }

  // Parse Accept-Language header
  const acceptLanguage = request.headers.get("accept-language")
  if (acceptLanguage) {
    const languages = acceptLanguage
      .split(",")
      .map((lang) => {
        const [code, q] = lang.trim().split(";q=")
        return { code: code.split("-")[0].toLowerCase(), quality: q ? parseFloat(q) : 1 }
      })
      .sort((a, b) => b.quality - a.quality)

    for (const { code } of languages) {
      if (SUPPORTED_LOCALES.includes(code)) {
        return code
      }
    }
  }

  return DEFAULT_LOCALE
}

// ─── Site-wide password (HTTP Basic Auth) ─────────────────────────
//
// When SITE_PASSWORD is set, every request — pages, assets and /api alike —
// needs the shared username and password before anything is served. This
// keeps a private review deployment private and keeps the paid AI endpoints
// out of reach of anyone without the credentials. Unset (local dev) = open.
//
// Production fails closed: on Vercel production, a missing SITE_PASSWORD
// returns 503 rather than silently publishing the site.

/** Constant-time string compare (no node:crypto in the Edge runtime). */
function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder()
  const x = enc.encode(a)
  const y = enc.encode(b)
  let diff = x.length ^ y.length
  const n = Math.max(x.length, y.length)
  for (let i = 0; i < n; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return diff === 0
}

function checkSiteAuth(request: NextRequest): NextResponse | null {
  // Vercel Cron cannot send the site password; it sends its own secret.
  // Only the keep-alive route accepts it (the route re-checks it too).
  const cronSecret = process.env.CRON_SECRET
  if (
    cronSecret &&
    request.nextUrl.pathname === "/api/cron/keepalive" &&
    safeEqual(request.headers.get("authorization") || "", `Bearer ${cronSecret}`)
  ) {
    return null
  }

  const user = process.env.SITE_USERNAME || "reviewer"
  const password = process.env.SITE_PASSWORD
  if (!password) {
    if (process.env.VERCEL_ENV === "production" || process.env.REQUIRE_SITE_PASSWORD === "1") {
      return new NextResponse("Site password not configured.", { status: 503 })
    }
    return null
  }

  const header = request.headers.get("authorization") || ""
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6))
      const sep = decoded.indexOf(":")
      if (sep >= 0) {
        const okUser = safeEqual(decoded.slice(0, sep), user)
        const okPass = safeEqual(decoded.slice(sep + 1), password)
        if (okUser && okPass) return null
      }
    } catch {
      // malformed header: fall through to the challenge
    }
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Amendo private preview", charset="UTF-8"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  })
}

export function middleware(request: NextRequest) {
  const denied = checkSiteAuth(request)
  if (denied) return denied

  const response = NextResponse.next()
  // A private preview must never be indexed, even if the link leaks.
  if (process.env.SITE_PASSWORD) response.headers.set("X-Robots-Tag", "noindex, nofollow")

  // The locale cookie only matters for pages.
  if (request.nextUrl.pathname.startsWith("/api")) return response

  // Set locale cookie if not present
  if (!request.cookies.get(LOCALE_COOKIE)) {
    const locale = getPreferredLocale(request)
    response.cookies.set(LOCALE_COOKIE, locale, {
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
      sameSite: "lax",
    })
  }

  return response
}

export const config = {
  // Everything, /api and static assets included, so the password covers it all.
  matcher: ["/:path*"],
}
