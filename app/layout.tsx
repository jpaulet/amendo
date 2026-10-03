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

export const metadata: Metadata = {
  title: "Democracy Project — GitHub for Laws. Wikipedia for Democracy.",
  description:
    "A civic platform where citizens propose, discuss, and vote on the laws that govern them. AI-powered policy translation, verified anonymous voting, and full transparency. Open source.",
  keywords: [
    "digital voting",
    "civic participation",
    "democracy",
    "civic tech",
    "constitutional amendments",
    "AI legal drafting",
    "participatory democracy",
    "citizen engagement",
  ],
  openGraph: {
    title: "Democracy Project — GitHub for Laws. Wikipedia for Democracy.",
    description: "A civic platform where citizens propose, discuss, and vote on the laws that govern them. AI-powered, verified, transparent, open source.",
    type: "website",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased">
        <NextAuthProvider>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <I18nProvider>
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
