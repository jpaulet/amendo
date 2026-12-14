"use client"

import { useEffect, useRef, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { AILawEditor } from "@/components/ai-law-editor"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Sparkles, Shield, Zap, Scale } from "lucide-react"
import { useI18n } from "@/lib/i18n/provider"

const examples = [
  "Los juicios tardan demasiado. Justicia retrasada es justicia negada.",
  "El alquiler es inaccesible en mi ciudad. Necesitamos control de precios.",
  "Los colegios públicos necesitan más financiación. Los profesores merecen un salario justo.",
  "No puedo ver a un médico sin esperar meses.",
  "Venden mis datos sin mi consentimiento.",
  "La política climática es solo palabras y ninguna acción.",
]

const examplesEn = [
  "Trials take far too long. Justice delayed is justice denied.",
  "Rent is unaffordable in my city. We need price controls.",
  "Public schools need more funding. Teachers deserve a fair salary.",
  "I can't see a doctor without waiting for months.",
  "My data is sold without my consent.",
  "Climate policy is all talk and no action.",
]

function AILabSearchParamsHandler() {
  const searchParams = useSearchParams()
  const dispatched = useRef(false)

  useEffect(() => {
    if (dispatched.current) return
    const idea = searchParams.get("idea")
    const scope = searchParams.get("scope")

    if (idea) {
      dispatched.current = true
      // Small delay to ensure the editor component is mounted
      setTimeout(() => {
        if (scope) {
          window.dispatchEvent(new CustomEvent("setAIScope", { detail: scope }))
        }
        window.dispatchEvent(new CustomEvent("setAIInput", { detail: idea }))
        // Trigger auto-generation by clicking the generate button after input is set
        setTimeout(() => {
          const btn = document.querySelector("[data-generate-btn]") as HTMLButtonElement
          if (btn && !btn.disabled) {
            btn.click()
          } else {
            // Fallback: find the generate button by its text content
            const buttons = document.querySelectorAll("button")
            for (const b of buttons) {
              if (b.textContent?.includes("Generate Amendment") && !b.disabled) {
                b.click()
                break
              }
            }
          }
        }, 300)
      }, 100)
    }
  }, [searchParams])

  return null
}

export function AILawEditorPage() {
  const { locale, tx } = useI18n()
  const list = locale === "en" ? examplesEn : examples
  return (
    <div className="min-h-screen py-8">
      <Suspense fallback={null}>
        <AILabSearchParamsHandler />
      </Suspense>
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">{tx("Motor de Políticas con IA", "AI policy engine")}</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            {tx("Laboratorio Legislativo IA", "AI Legislative Lab")}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {tx("Cuéntanos qué te frustra. La IA transforma frustraciones en lenguaje sencillo en propuestas legislativas estructuradas con texto legal, estimaciones presupuestarias y análisis de compatibilidad constitucional.", "Tell us what frustrates you. AI turns plain-language frustrations into structured legislative proposals, with legal text, budget estimates and a constitutional compatibility check.")}
          </p>
        </div>

        {/* Features bar */}
        <div className="flex flex-wrap justify-center gap-6 mb-12 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-foreground/50 icon-mono" />
            <span>{tx("Legislación española y autonómica", "Spanish national and regional law")}</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-foreground/50 icon-mono" />
            <span>{tx("La IA redacta el texto legal por ti", "AI drafts the legal text for you")}</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-foreground/50 icon-mono" />
            <span>{tx("Cada voto cuenta por igual", "Every vote counts equally")}</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-foreground/50 icon-mono" />
            <span>{tx("Generación instantánea", "Instant drafting")}</span>
          </div>
        </div>

        {/* AI Editor */}
        <AILawEditor />

        {/* Examples */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="font-heading text-2xl font-bold mb-6 text-center">{tx("Prueba estos ejemplos", "Try these examples")}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {list.map((example) => (
              <Card
                key={example}
                className="cursor-pointer hover:border-primary/30 hover:shadow-md transition-all group"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent("setAIInput", { detail: example }))
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }}
              >
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    &ldquo;{example}&rdquo;
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
