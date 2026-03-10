"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useI18n } from "@/lib/i18n/provider"
import { useAuth } from "@/components/auth-provider"
import { useAuthGate } from "@/components/auth-gate"
import { useApp, type JurisdictionScope } from "@/components/app-provider"
import { categories } from "@/lib/categories"
import { COMUNIDADES_AUTONOMAS } from "@/lib/laws/es/comunidades"
import {
  ArrowLeft, Sparkles, FileText, Scale, MapPin, Building2, ChevronRight,
  Loader2, CheckCircle2, AlertCircle,
} from "lucide-react"

const SCOPE_OPTIONS: { value: JurisdictionScope; label: string; icon: typeof MapPin }[] = [
  { value: "local", label: "Local (Municipio)", icon: MapPin },
  { value: "regional", label: "Regional (Provincia)", icon: MapPin },
  { value: "autonomica", label: "Comunidad Autónoma", icon: Building2 },
  { value: "nacional", label: "Nacional (España)", icon: Scale },
]

type Step = "write" | "generate" | "review"

export default function NewProposalPage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { requireAuth, AuthDialog } = useAuthGate()
  const router = useRouter()
  const { jurisdiction, setJurisdiction } = useApp()
  const [step, setStep] = useState<Step>("write")
  const [title, setTitle] = useState("")
  const [idea, setIdea] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [generating, setGenerating] = useState(false)
  const [legalText, setLegalText] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleGenerate = async () => {
    if (!requireAuth("proposal")) return
    if (!idea.trim() || !title.trim()) return
    setGenerating(true)
    setStep("generate")

    // Mock AI generation
    await new Promise((resolve) => setTimeout(resolve, 2500))

    const scopeLabel = SCOPE_OPTIONS.find((s) => s.value === jurisdiction.scope)?.label || "España"
    const caName = jurisdiction.comunidadAutonoma
      ? COMUNIDADES_AUTONOMAS.find((ca) => ca.id === jurisdiction.comunidadAutonoma)?.name
      : undefined
    const scopeContext = caName ? `${caName} (${scopeLabel})` : scopeLabel
    setLegalText(
      `ARTÍCULO 1. ${title}\n\nSECCIÓN 1. ${idea}\n\nSECCIÓN 2. El órgano legislativo competente de ${scopeContext} deberá, en un plazo no superior a dos años desde la ratificación de esta enmienda, promulgar la legislación necesaria para implementar y hacer cumplir las disposiciones establecidas en la Sección 1.\n\nSECCIÓN 3. Esta enmienda entrará en vigor inmediatamente tras su ratificación por la mayoría requerida según el marco constitucional español.\n\nSECCIÓN 4. Ninguna disposición de esta enmienda podrá interpretarse de manera que disminuya o limite los derechos y protecciones existentes otorgados a los ciudadanos bajo el ordenamiento constitucional vigente.`
    )
    setGenerating(false)
    setStep("review")
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: idea,
          category: selectedCategory || "governance",
          country: "ES",
          jurisdiction,
          legalText,
        }),
      })
      if (res.ok) {
        router.push("/proposals")
      }
    } catch {
      // Fallback navigation
      router.push("/proposals")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen py-8">
      <AuthDialog />
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/proposals" className="hover:text-primary flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> {t("common.proposals")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>Nueva propuesta</span>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-3 mb-10">
          {[
            { id: "write", label: "Escribir", num: 1 },
            { id: "generate", label: "Generar", num: 2 },
            { id: "review", label: "Revisar y enviar", num: 3 },
          ].map((s, i) => (
            <div key={s.id} className="flex items-center gap-3 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                step === s.id
                  ? "bg-foreground text-background"
                  : (["write", "generate", "review"].indexOf(step) > i)
                    ? "bg-brand-green text-white"
                    : "bg-muted text-muted-foreground"
              }`}>
                {["write", "generate", "review"].indexOf(step) > i ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : s.num}
              </div>
              <span className="text-sm font-medium hidden sm:block">{s.label}</span>
              {i < 2 && <div className="flex-1 h-px bg-border" />}
            </div>
          ))}
        </div>

        {/* Step 1: Write */}
        {step === "write" && (
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-2xl flex items-center gap-2">
                <FileText className="h-6 w-6 text-primary" />
                Escribe tu propuesta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Título de la propuesta</Label>
                <Input
                  id="title"
                  placeholder="Ej: Enmienda de Renta Básica Universal"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                />
                <p className="text-xs text-muted-foreground text-right">{title.length}/120</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="idea">Tu idea (lenguaje sencillo)</Label>
                <textarea
                  id="idea"
                  placeholder="Describe tu propuesta en lenguaje sencillo. Nuestra IA la transformará en texto legal apropiado..."
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  className="w-full p-3 bg-background border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring min-h-[140px]"
                  maxLength={1000}
                />
                <p className="text-xs text-muted-foreground text-right">{idea.length}/1000</p>
              </div>

              <div className="space-y-2">
                <Label>Categoría</Label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Badge
                      key={cat.id}
                      variant={selectedCategory === cat.id ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setSelectedCategory(selectedCategory === cat.id ? "" : cat.id)}
                    >
                      {cat.emoji} {cat.name}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Ámbito territorial</Label>
                <div className="flex gap-2 flex-wrap">
                  {SCOPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setJurisdiction({ ...jurisdiction, scope: opt.value })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        jurisdiction.scope === opt.value
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted hover:bg-muted/80"
                      }`}
                    >
                      <opt.icon className="h-3.5 w-3.5" />
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {(jurisdiction.scope === "autonomica" || jurisdiction.scope === "regional" || jurisdiction.scope === "local") && (
                <div className="space-y-2">
                  <Label>Comunidad Autónoma</Label>
                  <div className="flex gap-1.5 flex-wrap">
                    {COMUNIDADES_AUTONOMAS.map((ca) => (
                      <button
                        key={ca.id}
                        onClick={() => setJurisdiction({ ...jurisdiction, comunidadAutonoma: ca.id })}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          jurisdiction.comunidadAutonoma === ca.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted hover:bg-muted/80"
                        }`}
                      >
                        {ca.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleGenerate}
                  disabled={!title.trim() || !idea.trim()}
                  className="bg-foreground text-background hover:bg-foreground/90"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {t("ai.generate")}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Generating */}
        {step === "generate" && generating && (
          <Card>
            <CardContent className="py-16 text-center">
              <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto mb-4" />
              <h3 className="font-heading text-xl font-semibold mb-2">{t("ai.generating")}</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Transformando tu idea en texto legal adaptado al marco jurídico español...
              </p>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Review */}
        {step === "review" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-2xl flex items-center gap-2">
                  <CheckCircle2 className="h-6 w-6 text-brand-green" />
                  Revisa tu propuesta
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-heading font-semibold text-lg mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground">{idea}</p>
                  <div className="flex gap-2 mt-3">
                    {selectedCategory && (
                      <Badge variant="secondary">{categories.find((c) => c.id === selectedCategory)?.emoji} {categories.find((c) => c.id === selectedCategory)?.name}</Badge>
                    )}
                    <Badge variant="outline">
                      <Scale className="h-3 w-3 mr-1" />
                      {SCOPE_OPTIONS.find((s) => s.value === jurisdiction.scope)?.label}
                      {jurisdiction.comunidadAutonoma && ` - ${COMUNIDADES_AUTONOMAS.find((ca) => ca.id === jurisdiction.comunidadAutonoma)?.name}`}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label className="mb-3 block">Texto legal generado</Label>
                  <div className="bg-muted/50 p-6 rounded-lg font-mono text-sm whitespace-pre-line border-l-4 border-primary leading-relaxed">
                    {legalText}
                  </div>
                </div>

                <div className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800/30">
                  <AlertCircle className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-orange-700 dark:text-orange-300">
                    Este texto legal ha sido generado por IA para fines de debate. Será revisado y mejorado por la comunidad antes de cualquier adopción formal.
                  </p>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <Button variant="outline" onClick={() => setStep("write")}>
                    Editar propuesta
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="bg-foreground text-background hover:bg-foreground/90"
                  >
                    {submitting ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Enviando...</>
                    ) : (
                      <>{t("ai.submitVote")}</>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
