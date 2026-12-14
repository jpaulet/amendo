"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { type Locale, defaultLocale, locales, localeNames, t } from "./translations"

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: Parameters<typeof t>[1]) => string
  /** Inline translation for text not in the key table: English when the locale is "en", else Spanish. */
  tx: (es: string, en: string) => string
  locales: readonly Locale[]
  localeNames: Record<Locale, string>
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

function getCookieLocale(): Locale {
  if (typeof document === "undefined") return defaultLocale
  const match = document.cookie.match(/NEXT_LOCALE=(\w+)/)
  const val = match?.[1] as Locale | undefined
  return val && (locales as readonly string[]).includes(val) ? val : defaultLocale
}

function setCookieLocale(locale: Locale) {
  document.cookie = `NEXT_LOCALE=${locale};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`
}

export function I18nProvider({ children, initialLocale }: { children: ReactNode; initialLocale?: Locale }) {
  // The server reads the cookie too (app/layout.tsx), so the first render is
  // already in the right language — no flash of Spanish before switching.
  const [locale, setLocaleState] = useState<Locale>(initialLocale ?? defaultLocale)

  useEffect(() => {
    setLocaleState(getCookieLocale())
  }, [])

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale)
    setCookieLocale(newLocale)
    document.documentElement.lang = newLocale
    // Server-rendered text (e.g. the Constitution) reads the cookie, so refresh it.
    window.location.reload()
  }

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t: (key) => t(locale, key),
        tx: (es: string, en: string) => (locale === "en" ? en : es),
        locales: locales,
        localeNames,
      }}
    >
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error("useI18n must be used within I18nProvider")
  return context
}
