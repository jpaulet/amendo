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

export function middleware(request: NextRequest) {
  const response = NextResponse.next()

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
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"],
}
