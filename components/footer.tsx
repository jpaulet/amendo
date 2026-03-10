"use client"

import Link from "next/link"
import { Shield, Github, Globe } from "lucide-react"
import { useI18n } from "@/lib/i18n/provider"

export function Footer() {
  const { t } = useI18n()

  return (
    <footer className="border-t border-border bg-muted/30 py-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded bg-foreground flex items-center justify-center">
                <Shield className="h-3.5 w-3.5 text-background" />
              </div>
              <span className="font-heading font-bold text-sm">Democracy Project</span>
            </div>
            <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
              {t("footer.tagline")}
            </p>
            <p className="text-[10px] font-mono text-muted-foreground/60 mb-3">AGPL-3.0 · Content CC BY 4.0</p>
            <div className="flex gap-2">
              <a href="https://github.com/democracyproject" target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded border border-border flex items-center justify-center hover:border-foreground/30 transition-colors cursor-pointer" aria-label="GitHub">
                <Github className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
              <a href="https://democracyproject.io" target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded border border-border flex items-center justify-center hover:border-foreground/30 transition-colors cursor-pointer" aria-label="Website">
                <Globe className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-4">{t("nav.platform")}</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/proposals" className="hover:text-foreground transition-colors">{t("nav.proposals")}</Link></li>
              <li><Link href="/categories" className="hover:text-foreground transition-colors">{t("nav.categories")}</Link></li>
              <li><Link href="/constitution" className="hover:text-foreground transition-colors">{t("nav.constitution")}</Link></li>
              <li><Link href="/dashboard" className="hover:text-foreground transition-colors">{t("nav.dashboard")}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-4">{t("nav.learn")}</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/about" className="hover:text-foreground transition-colors">{t("nav.about")}</Link></li>
              <li><Link href="/how-it-works" className="hover:text-foreground transition-colors">{t("nav.howItWorks")}</Link></li>
              <li><Link href="/faq" className="hover:text-foreground transition-colors">{t("nav.faq")}</Link></li>
              <li><Link href="/get-started" className="hover:text-foreground transition-colors">Empezar</Link></li>
              <li><Link href="/roadmap" className="hover:text-foreground transition-colors">Hoja de ruta</Link></li>
              <li><Link href="/manifesto" className="hover:text-foreground transition-colors">Manifiesto</Link></li>
              <li><Link href="/community-guidelines" className="hover:text-foreground transition-colors">Normas de la comunidad</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-4">Legal</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/legal" className="hover:text-foreground transition-colors">Política de privacidad</Link></li>
              <li><Link href="/legal" className="hover:text-foreground transition-colors">Términos del servicio</Link></li>
              <li><Link href="/legal" className="hover:text-foreground transition-colors">Política de cookies</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[11px] text-muted-foreground">
            &copy; {new Date().getFullYear()} {t("footer.copyright")}
          </p>
          <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
            <span>GitHub para las Leyes</span>
            <span className="text-border">/</span>
            <span>Wikipedia para la Democracia</span>
            <span className="text-border">/</span>
            <span>Código Abierto</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
