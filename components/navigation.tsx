"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "./theme-toggle"
import { LanguageSwitcher } from "./language-switcher"
import { useI18n } from "@/lib/i18n/provider"
import { useAuth } from "@/components/auth-provider"
import { useApp } from "@/components/app-provider"
import { useAdmin } from "@/components/admin-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Menu, X, ChevronDown, Shield, Sparkles, LogOut, LayoutDashboard, Globe } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const countries = [
  { code: "ES", name: "Spain", flag: "\uD83C\uDDEA\uD83C\uDDF8" },
  { code: "US", name: "United States", flag: "\uD83C\uDDFA\uD83C\uDDF8" },
  { code: "FR", name: "France", flag: "\uD83C\uDDEB\uD83C\uDDF7" },
  { code: "DE", name: "Germany", flag: "\uD83C\uDDE9\uD83C\uDDEA" },
  { code: "UK", name: "United Kingdom", flag: "\uD83C\uDDEC\uD83C\uDDE7" },
  { code: "MX", name: "Mexico", flag: "\uD83C\uDDF2\uD83C\uDDFD" },
  { code: "AR", name: "Argentina", flag: "\uD83C\uDDE6\uD83C\uDDF7" },
  { code: "BR", name: "Brazil", flag: "\uD83C\uDDE7\uD83C\uDDF7" },
  { code: "CO", name: "Colombia", flag: "\uD83C\uDDE8\uD83C\uDDF4" },
  { code: "PT", name: "Portugal", flag: "\uD83C\uDDF5\uD83C\uDDF9" },
]

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const { t } = useI18n()
  const { user, logout } = useAuth()
  const { selectedCountry, setSelectedCountry } = useApp()
  const { adminBarVisible } = useAdmin()

  const selectedFlag = countries.find((c) => c.code === selectedCountry)?.flag || "\uD83C\uDDEA\uD83C\uDDF8"

  return (
    <nav className="fixed w-full glass z-50 border-b border-border/50" style={{ top: adminBarVisible ? "20px" : "0" }}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo — goes home */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded bg-foreground flex items-center justify-center">
              <Shield className="h-3.5 w-3.5 text-background" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-sm leading-tight tracking-tight">Democracy</span>
              <span className="text-[9px] font-mono text-muted-foreground leading-none tracking-widest uppercase">Project</span>
            </div>
          </Link>

          {/* Desktop Navigation — direct visible links */}
          <div className="hidden lg:flex items-center space-x-1">
            <Link href="/proposals" className="px-3 py-2 text-sm font-semibold text-foreground/80 hover:text-primary hover:bg-primary/5 rounded-lg transition-all">
              {t("nav.proposals")}
            </Link>
            <Link href="/constitution" className="px-3 py-2 text-sm font-semibold text-foreground/80 hover:text-primary hover:bg-primary/5 rounded-lg transition-all">
              {t("nav.constitution")}
            </Link>
            <Link href="/ai-lab" className="px-3 py-2 text-sm font-semibold text-foreground/80 hover:text-primary hover:bg-primary/5 rounded-lg transition-all flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              AI Lab
            </Link>
            <Link href="/categories" className="px-3 py-2 text-sm font-semibold text-foreground/80 hover:text-primary hover:bg-primary/5 rounded-lg transition-all">
              {t("nav.categories")}
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger className="px-3 py-2 text-sm font-medium text-foreground/60 hover:text-primary hover:bg-primary/5 rounded-lg transition-all flex items-center gap-1 cursor-pointer">
                {t("nav.learn")} <ChevronDown className="h-3.5 w-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center">
                <DropdownMenuItem asChild>
                  <Link href="/about">{t("nav.about")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/how-it-works">{t("nav.howItWorks")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/faq">{t("nav.faq")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/roadmap">Roadmap</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/manifesto">Manifesto</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/community-guidelines">Community Guidelines</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Right side */}
          <div className="hidden lg:flex items-center gap-2">
            {/* Country selector */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer text-sm">
                <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{selectedFlag} {selectedCountry}</span>
                <ChevronDown className="h-3 w-3 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {countries.map((c) => (
                  <DropdownMenuItem
                    key={c.code}
                    onClick={() => setSelectedCountry(c.code)}
                    className={`cursor-pointer ${selectedCountry === c.code ? "bg-primary/10 text-primary font-medium" : ""}`}
                  >
                    {c.flag} {c.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <LanguageSwitcher />
            <ThemeToggle />
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{user.name}</span>
                  <ChevronDown className="h-3 w-3 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="cursor-pointer">
                      <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/proposals/new" className="cursor-pointer">
                      <Sparkles className="h-4 w-4 mr-2" /> New Proposal
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive">
                    <LogOut className="h-4 w-4 mr-2" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link href="/sign-in">
                  <Button variant="ghost" size="sm" className="text-sm cursor-pointer">
                    {t("nav.signIn")}
                  </Button>
                </Link>
                <Link href="/sign-up">
                  <Button size="sm" className="cursor-pointer">
                    Participate
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile */}
          <div className="lg:hidden flex items-center gap-1.5">
            {/* Mobile country selector */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer text-xs">
                <span>{selectedFlag}</span>
                <ChevronDown className="h-3 w-3 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                {countries.map((c) => (
                  <DropdownMenuItem
                    key={c.code}
                    onClick={() => setSelectedCountry(c.code)}
                    className={`cursor-pointer text-xs ${selectedCountry === c.code ? "bg-primary/10 text-primary font-medium" : ""}`}
                  >
                    {c.flag} {c.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <LanguageSwitcher />
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(!isOpen)} className="p-2">
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="lg:hidden py-4 border-t border-border/50 space-y-1">
            {[
              { href: "/proposals", label: t("nav.proposals") },
              { href: "/constitution", label: t("nav.constitution") },
              { href: "/ai-lab", label: "AI Lab" },
              { href: "/categories", label: t("nav.categories") },
              { href: "/dashboard", label: t("nav.dashboard") },
              { href: "/about", label: t("nav.about") },
              { href: "/how-it-works", label: t("nav.howItWorks") },
              { href: "/faq", label: t("nav.faq") },
              { href: "/roadmap", label: "Roadmap" },
              { href: "/manifesto", label: "Manifesto" },
              { href: "/community-guidelines", label: "Community Guidelines" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block py-2 px-3 text-sm font-medium text-foreground/70 hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <div className="flex gap-2 pt-3 border-t border-border/50">
                <div className="flex items-center gap-2 flex-1 px-3 py-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{user.name}</span>
                </div>
                <Button variant="outline" size="sm" onClick={() => { logout(); setIsOpen(false) }} className="cursor-pointer">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex gap-2 pt-3 border-t border-border/50">
                <Link href="/sign-in" className="flex-1" onClick={() => setIsOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full cursor-pointer">{t("nav.signIn")}</Button>
                </Link>
                <Link href="/sign-up" className="flex-1" onClick={() => setIsOpen(false)}>
                  <Button size="sm" className="w-full bg-foreground text-background hover:bg-foreground/90 cursor-pointer">Participate</Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
