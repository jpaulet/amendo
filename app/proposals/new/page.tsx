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
import { STAGES, STAGE_ORDER, type ProposalStage } from "@/lib/proposal-lifecycle"
import { getLevelForXP, canCreateIdea, canCreateBorradorDirectly, canCreateProposalDirectly } from "@/lib/reputation"
import { QualityMeter, useProposalQuality } from "@/components/quality-meter"
import {
  ArrowLeft, Sparkles, FileText, Scale, MapPin, Building2, ChevronRight,
  Loader2, CheckCircle2, AlertCircle, Lightbulb, FileEdit, Shield, Lock,
  AlertTriangle, Award, Bot,
} from "lucide-react"

const SCOPE_OPTIONS: { value: JurisdictionScope; label: string; icon: typeof MapPin }[] = [
  { value: "local", label: "Local (Municipio)", icon: MapPin },
  { value: "regional", label: "Regional (Provincia)", icon: MapPin },
  { value: "autonomica", label: "Comunidad Autónoma", icon: Building2 },
  { value: "nacional", label: "Nacional (España)", icon: Scale },
]

type Step = "write" | "ai-review" | "generate" | "review"

interface AIReviewResult {
  passed: boolean
  score: number
  flags: { category: string; severity: string; reason: string }[]
  suggestions: { suggested: string; reason?: string }[]
  enhancedDescription: string | null
}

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
  const [aiReview, setAiReview] = useState<AIReviewResult | null>(null)
  const [aiReviewing, setAiReviewing] = useState(false)

  const quality = useProposalQuality(idea, title)
  const userXP = user?.xp || 0
  const userLevel = getLevelForXP(userXP)

  // Determine what stage the user can create at based on reputation
  const canCreateBorrador = canCreateBorradorDirectly(userXP)
  const canCreatePropuesta = canCreateProposalDirectly(userXP)
  const targetStage: ProposalStage = canCreatePropuesta ? "propuesta" : canCreateBorrador ? "borrador" : "idea"
  const stageConfig = STAGES[targetStage]

  // AI content review — checks for racism, fascism, viability, contradictions, etc.
  const handleAIReview = async () => {
    if (!quality.passed) return
    setAiReviewing(true)
    setStep("ai-review")

    try {
      const res = await fetch("/api/moderation/review-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: idea,
          contentType: "proposal",
        }),
      })

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
      }

      const data = await res.json()
      setAiReview({
        passed: data.passed,
        score: data.score || data.qualityScore || 0,
        flags: data.flags || [],
        // The API returns AISuggestion objects; keep only what we render.
        suggestions: (data.suggestions || []).map((s: { suggested?: string; reason?: string } | string) =>
          typeof s === "string" ? { suggested: s } : { suggested: s.suggested || "", reason: s.reason }
        ).filter((s: { suggested: string }) => s.suggested),
        enhancedDescription: null,
      })
    } catch (err) {
      // Fallback: at minimum use the quality score
      setAiReview({
        passed: quality.passed,
        score: quality.score,
        flags: [],
        suggestions: [{ suggested: "No se pudo conectar con el servicio de revisión. La propuesta será revisada por la comunidad." }],
        enhancedDescription: null,
      })
    }
    setAiReviewing(false)
  }

  const handleGenerate = async () => {
    if (!requireAuth("proposal")) return
    if (!idea.trim() || !title.trim()) return
    if (!quality.passed) return
    setGenerating(true)
    setStep("generate")

    // In production: call /api/generate-proposal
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
          category: categories.find((c) => c.id === selectedCategory)?.name || "Gobernanza",
          country: "ES",
          jurisdiction,
          legalText: targetStage !== "idea" ? legalText : null,
          stage: targetStage,
          authorId: user?.id,
          authorName: user?.name,
        }),
      })
      if (res.ok) {
        router.push("/proposals")
      }
    } catch {
      router.push("/proposals")
    } finally {
      setSubmitting(false)
    }
  }

  const stepConfig = [
    { id: "write", label: "Escribir", num: 1 },
    { id: "ai-review", label: "Revisión IA", num: 2 },
    { id: "generate", label: "Generar", num: 3 },
    { id: "review", label: "Publicar", num: 4 },
  ]
  const stepIndex = stepConfig.findIndex((s) => s.id === step)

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
          <span>Nueva {stageConfig.label.toLowerCase()}</span>
        </div>

        {/* Target stage badge */}
        <div className={`mb-6 p-4 rounded-xl border ${stageConfig.borderColor} ${stageConfig.bgColor} flex items-start gap-3`}>
          <div className={`p-2 rounded-lg ${stageConfig.bgColor} ${stageConfig.color}`}>
            {targetStage === "idea" ? <Lightbulb className="h-5 w-5" /> : targetStage === "borrador" ? <FileEdit className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`font-semibold text-sm ${stageConfig.color}`}>Creando: {stageConfig.label}</h3>
              <Badge variant="outline" className="text-[10px] font-mono">
                <Award className="h-2.5 w-2.5 mr-0.5" />Nivel {userLevel.level} — {userLevel.name}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{stageConfig.description}</p>
            {!canCreateBorrador && (
              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                <Lock className="h-2.5 w-2.5" /> Alcanza nivel 3 (200 XP) para crear borradores directamente
              </p>
            )}
          </div>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-3 mb-10">
          {stepConfig.map((s, i) => (
            <div key={s.id} className="flex items-center gap-3 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                step === s.id
                  ? "bg-foreground text-background"
                  : stepIndex > i
                    ? "bg-brand-green text-white"
                    : "bg-muted text-muted-foreground"
              }`}>
                {stepIndex > i ? <CheckCircle2 className="h-4 w-4" /> : s.num}
              </div>
              <span className="text-sm font-medium hidden sm:block">{s.label}</span>
              {i < stepConfig.length - 1 && <div className="flex-1 h-px bg-border" />}
            </div>
          ))}
        </div>

        {/* Step 1: Write */}
        {step === "write" && (
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-2xl flex items-center gap-2">
                <FileText className="h-6 w-6 text-primary" />
                Describe tu {targetStage === "idea" ? "idea" : "propuesta"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Título</Label>
                <Input
                  id="title"
                  placeholder="Ej: Regulación de alquileres en zonas tensionadas"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                />
                <p className="text-xs text-muted-foreground text-right">{title.length}/120</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="idea">Descripción (lenguaje sencillo)</Label>
                <textarea
                  id="idea"
                  placeholder="Describe el problema que quieres resolver, a quién afecta, qué propones concretamente y por qué es necesario. Cuanto más detallada sea tu descripción, mejor será la propuesta generada."
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  className="w-full p-3 bg-background border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring min-h-[180px]"
                  maxLength={1500}
                />
                <p className="text-xs text-muted-foreground text-right">{idea.length}/1500</p>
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

              {/* Quality evaluation */}
              {(title.trim() || idea.trim()) && (
                <QualityMeter text={idea} title={title} />
              )}

              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleAIReview}
                  disabled={!title.trim() || !idea.trim() || !quality.passed}
                  className="bg-foreground text-background hover:bg-foreground/90"
                >
                  <Bot className="h-4 w-4 mr-2" />
                  Verificar con IA
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: AI Review */}
        {step === "ai-review" && (
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-2xl flex items-center gap-2">
                <Bot className="h-6 w-6 text-primary" />
                Revisión de inteligencia artificial
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {aiReviewing ? (
                <div className="py-12 text-center">
                  <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto mb-4" />
                  <h3 className="font-heading text-lg font-semibold mb-2">Analizando contenido...</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Verificando que el contenido sea respetuoso, viable, constitucional y no discriminatorio.
                  </p>
                  <div className="mt-6 space-y-2 max-w-sm mx-auto text-left">
                    {["Análisis de contenido discriminatorio", "Verificación de viabilidad", "Compatibilidad constitucional", "Coherencia y contradicciones", "Evaluación de calidad"].map((label, i) => (
                      <div key={label} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center ${i < 3 ? "bg-brand-green text-white" : "bg-muted"}`}>
                          {i < 3 ? <CheckCircle2 className="h-2.5 w-2.5" /> : <span className="animate-pulse">·</span>}
                        </div>
                        {label}
                      </div>
                    ))}
                  </div>
                </div>
              ) : aiReview ? (
                <div className="space-y-6">
                  {/* Flags (critical issues) */}
                  {aiReview.flags.filter((f) => f.severity === "CRITICAL").length > 0 && (
                    <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30">
                      <div className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400 mb-2">
                        <Shield className="h-4 w-4" /> Contenido no admitido
                      </div>
                      {aiReview.flags.filter((f) => f.severity === "CRITICAL").map((flag, i) => (
                        <div key={i} className="text-sm text-red-600 dark:text-red-300 mb-1">
                          <Badge variant="outline" className="text-[10px] mr-2 text-red-500 border-red-300">{flag.category}</Badge>
                          {flag.reason}
                        </div>
                      ))}
                      <p className="text-xs text-red-500/80 mt-3">
                        Debes modificar el contenido para que sea compatible con los valores democráticos y los derechos fundamentales.
                      </p>
                    </div>
                  )}

                  {/* Warnings */}
                  {aiReview.flags.filter((f) => ["HIGH", "MEDIUM", "LOW"].includes(f.severity)).length > 0 && (
                    <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30">
                      <div className="flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-400 mb-2">
                        <AlertTriangle className="h-4 w-4" /> Advertencias
                      </div>
                      {aiReview.flags.filter((f) => ["HIGH", "MEDIUM", "LOW"].includes(f.severity)).map((flag, i) => (
                        <div key={i} className="text-sm text-amber-600 dark:text-amber-300 mb-1">{flag.reason}</div>
                      ))}
                    </div>
                  )}

                  {/* Suggestions */}
                  {aiReview.suggestions.length > 0 && (
                    <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/30">
                      <div className="flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400 mb-2">
                        <Lightbulb className="h-4 w-4" /> Sugerencias para mejorar
                      </div>
                      <ul className="space-y-1.5">
                        {aiReview.suggestions.map((s, i) => (
                          <li key={i} className="text-sm text-blue-600 dark:text-blue-300 flex items-start gap-2">
                            <span className="text-blue-400 mt-1">•</span>
                            <span>
                              {s.suggested}
                              {s.reason && <span className="block text-xs text-blue-500/80 dark:text-blue-300/70 mt-0.5">{s.reason}</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* All clear */}
                  {aiReview.passed && aiReview.flags.length === 0 && (
                    <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/30">
                      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" /> Contenido verificado
                      </div>
                      <p className="text-sm text-emerald-600 dark:text-emerald-300 mt-1">
                        El contenido es respetuoso, viable y compatible con el marco constitucional.
                      </p>
                    </div>
                  )}

                  {/* Preview */}
                  <div className="p-4 rounded-lg border border-border bg-muted/30">
                    <h4 className="font-semibold text-sm mb-1">{title}</h4>
                    <p className="text-sm text-muted-foreground">{idea}</p>
                    <div className="flex gap-2 mt-3">
                      {selectedCategory && (
                        <Badge variant="secondary">{categories.find((c) => c.id === selectedCategory)?.emoji} {categories.find((c) => c.id === selectedCategory)?.name}</Badge>
                      )}
                      <Badge variant="outline" className={`${stageConfig.color}`}>{stageConfig.label}</Badge>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 justify-end pt-2">
                    <Button variant="outline" onClick={() => { setStep("write"); setAiReview(null) }}>
                      Editar
                    </Button>
                    {aiReview.passed ? (
                      <Button
                        onClick={handleGenerate}
                        className="bg-foreground text-background hover:bg-foreground/90"
                      >
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generar texto legal
                      </Button>
                    ) : (
                      <Button
                        disabled
                        className="bg-foreground text-background"
                      >
                        <Shield className="h-4 w-4 mr-2" />
                        Corrige los problemas para continuar
                      </Button>
                    )}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        )}

        {/* Step 3: Generating */}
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

        {/* Step 4: Review */}
        {step === "review" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-2xl flex items-center gap-2">
                  <CheckCircle2 className="h-6 w-6 text-brand-green" />
                  Revisa y publica como {stageConfig.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-heading font-semibold text-lg">{title}</h3>
                    <Badge className={`${stageConfig.bgColor} ${stageConfig.color} border ${stageConfig.borderColor}`}>
                      {stageConfig.label}
                    </Badge>
                  </div>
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

                {legalText && (
                  <div>
                    <Label className="mb-3 block">Texto legal generado</Label>
                    <div className="bg-muted/50 p-6 rounded-lg font-mono text-sm whitespace-pre-line border-l-4 border-primary leading-relaxed">
                      {legalText}
                    </div>
                  </div>
                )}

                {/* Stage lifecycle info */}
                <div className="p-4 rounded-lg border border-border bg-muted/30">
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-amber-500" /> ¿Qué pasa después?
                  </h4>
                  <div className="space-y-2 text-xs text-muted-foreground">
                    {targetStage === "idea" && (
                      <>
                        <p>Tu idea se publicará y la comunidad podrá votar y comentar.</p>
                        <p>Si alcanza <strong>{STAGES.idea.minUpvotes}+ votos</strong> con <strong>≥{STAGES.idea.minApproval}% aprobación</strong> y <strong>{STAGES.idea.minCommenters}+ participantes</strong>, pasará automáticamente a <strong>Borrador</strong>.</p>
                        <p>En la fase de borrador, la IA enriquecerá la propuesta con contexto legal, análisis de impacto y texto legislativo.</p>
                      </>
                    )}
                    {targetStage === "borrador" && (
                      <>
                        <p>Tu borrador se publicará con análisis de IA incluido.</p>
                        <p>Si alcanza <strong>{STAGES.borrador.minUpvotes}+ votos</strong> con <strong>≥{STAGES.borrador.minApproval}% aprobación</strong>, pasará a <strong>Propuesta</strong> formal.</p>
                      </>
                    )}
                    {targetStage === "propuesta" && (
                      <p>Tu propuesta se publicará directamente para revisión por expertos y votación de la comunidad.</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800/30">
                  <AlertCircle className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-orange-700 dark:text-orange-300">
                    Este texto legal ha sido generado por IA para fines de debate. Será revisado y mejorado por la comunidad antes de cualquier consideración formal.
                  </p>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <Button variant="outline" onClick={() => setStep("write")}>
                    Editar
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="bg-foreground text-background hover:bg-foreground/90"
                  >
                    {submitting ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Publicando...</>
                    ) : (
                      <>Publicar {stageConfig.label}</>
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
