import type React from "react"
import "./globals.css"
import type { Metadata } from "next"
import { Inter, Outfit } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { NextAuthProvider } from "@/components/session-provider"
import { AuthProvider } from "@/components/auth-provider"
import { AppProvider } from "@/components/app-provider"
import { AdminProvider } from "@/components/admin-provider"
import { AdminBar } from "@/components/admin-bar"
import { AdminLayoutWrapper } from "@/components/admin-layout-wrapper"
import { I18nProvider } from "@/lib/i18n/provider"
import { getServerLocale } from "@/lib/i18n/server"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
})

const KEYWORDS = [
  "digital voting",
  "civic participation",
  "democracy",
  "civic tech",
  "constitutional amendments",
  "AI legal drafting",
  "participatory democracy",
  "citizen engagement",
]

export function generateMetadata(): Metadata {
  const en = getServerLocale() === "en"
  const title = en
    ? "Amendo — GitHub for laws. Wikipedia for democracy."
    : "Amendo — GitHub para las leyes. Wikipedia para la democracia."
  return {
    title,
    description: en
      ? "An open platform to propose, debate and vote on changes to the rules that affect us. Every amendment with its history, its debate and its vote. Open source."
      : "Plataforma abierta para proponer, debatir y votar cambios en las normas que nos afectan. Cada enmienda con su historial, su debate y su votación. Código abierto.",
    keywords: KEYWORDS,
    openGraph: {
      title,
      description: en
        ? "Propose, debate and vote on changes to the rules that affect us."
        : "Propón, debate y vota cambios en las normas que nos afectan.",
      siteName: "Amendo",
      locale: en ? "en_GB" : "es_ES",
      type: "website",
    },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = getServerLocale()
  return (
    <html lang={locale} suppressHydrationWarning className={`${inter.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased">
        <NextAuthProvider>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <I18nProvider initialLocale={locale}>
            <AdminProvider>
              <AppProvider>
                <AuthProvider>
                  <AdminBar />
                  <Navigation />
                  <AdminLayoutWrapper>{children}</AdminLayoutWrapper>
                  <Footer />
                </AuthProvider>
              </AppProvider>
            </AdminProvider>
          </I18nProvider>
        </ThemeProvider>
        </NextAuthProvider>
      </body>
    </html>
  )
}
