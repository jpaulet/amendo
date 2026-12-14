import { cookies } from "next/headers"
import { type Locale, defaultLocale, locales } from "./translations"

/** The visitor's locale, from the same NEXT_LOCALE cookie the client provider writes. */
export function getServerLocale(): Locale {
  const val = cookies().get("NEXT_LOCALE")?.value
  return val && (locales as readonly string[]).includes(val) ? (val as Locale) : defaultLocale
}

/** Server-side counterpart of the provider's `tx`. */
export function serverTx(locale: Locale) {
  return (es: string, en: string) => (locale === "en" ? en : es)
}
