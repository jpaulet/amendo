"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuthGate } from "@/components/auth-gate"
import { useApp, type JurisdictionScope } from "@/components/app-provider"
import { useI18n } from "@/lib/i18n/provider"
import { COMUNIDADES_AUTONOMAS } from "@/lib/laws/es/comunidades"
import { Loader2, Sparkles, Scale, MapPin, Building2 } from "lucide-react"
import { AIProposalPipeline, type ProposalResult } from "@/components/ai-proposal-pipeline"
import { useRouter } from "next/navigation"
import { submitProposal } from "@/lib/submit-proposal"

const SCOPE_OPTIONS: { value: JurisdictionScope; icon: typeof MapPin }[] = [
  { value: "local", icon: MapPin },
  { value: "regional", icon: MapPin },
  { value: "autonomica", icon: Building2 },
  { value: "nacional", icon: Scale },
]

const STEP_INTERVALS = [1800, 2200, 2800, 3200, 2500, 2000, 1500]

export function AILawEditor() {
  const [input, setInput] = useState("")
  const { jurisdiction, setJurisdiction } = useApp()
  const { t, tx, locale } = useI18n()
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [proposalResult, setProposalResult] = useState<ProposalResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()
  const { requireAuth, AuthDialog } = useAuthGate()
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const apiCompleteRef = useRef(false)
  const pendingResultRef = useRef<ProposalResult | null>(null)
  const currentStepRef = useRef(0)

  // Listen for custom events from example cards and home page
  useEffect(() => {
    const inputHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (typeof detail === "string") setInput(detail)
    }
    const scopeHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail as JurisdictionScope
      if (detail && ["local", "regional", "autonomica", "nacional"].includes(detail)) {
        setJurisdiction({ ...jurisdiction, scope: detail })
      }
    }
    window.addEventListener("setAIInput", inputHandler)
    window.addEventListener("setAIScope", scopeHandler)
    return () => {
      window.removeEventListener("setAIInput", inputHandler)
      window.removeEventListener("setAIScope", scopeHandler)
    }
  }, [setJurisdiction, jurisdiction])

  // Advance pipeline steps with timing
  const advanceStep = useCallback(() => {
    const nextStep = currentStepRef.current + 1

    if (apiCompleteRef.current && nextStep >= 6) {
      currentStepRef.current = 7
      setCurrentStep(7)
      setTimeout(() => {
        setProposalResult(pendingResultRef.current)
        setIsProcessing(false)
      }, 800)
      return
    }

    if (nextStep < 7) {
      currentStepRef.current = nextStep
      setCurrentStep(nextStep)
      const interval = apiCompleteRef.current
        ? Math.min(STEP_INTERVALS[nextStep], 800)
        : STEP_INTERVALS[nextStep]
      stepTimerRef.current = setTimeout(advanceStep, interval)
    } else if (apiCompleteRef.current) {
      currentStepRef.current = 7
      setCurrentStep(7)
      setTimeout(() => {
        setProposalResult(pendingResultRef.current)
        setIsProcessing(false)
      }, 800)
    } else {
      currentStepRef.current = 6
      setCurrentStep(6)
    }
  }, [])

  const handleGenerate = async () => {
    if (!input.trim()) return
    setIsProcessing(true)
    setProposalResult(null)
    setError(null)
    setCurrentStep(0)
    currentStepRef.current = 0
    apiCompleteRef.current = false
    pendingResultRef.current = null

    stepTimerRef.current = setTimeout(advanceStep, STEP_INTERVALS[0])

    try {
      const res = await fetch("/api/generate-proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea: input,
          country: "ES",
          jurisdiction: jurisdiction,
          // Language the citizen-facing parts of the draft are written in.
          language: locale === "en" ? "en" : "es",
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: tx("Error desconocido", "Unknown error") }))
        throw new Error(data.error || `${tx("API devolvió", "API returned")} ${res.status}`)
      }

      const result: ProposalResult = await res.json()
      pendingResultRef.current = result
      apiCompleteRef.current = true

      if (currentStepRef.current >= 6) {
        if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
        setCurrentStep(7)
        setTimeout(() => {
          setProposalResult(result)
          setIsProcessing(false)
        }, 800)
      }
    } catch (err) {
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
      setError(err instanceof Error ? err.message : tx("Error al generar la propuesta", "Could not generate the proposal"))
      setIsProcessing(false)
      setCurrentStep(0)
    }
  }

  const handleSubmitForVote = async () => {
    if (!requireAuth("proposal") || !proposalResult || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const { id } = await submitProposal(proposalResult, input)
      router.push(`/proposal/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : tx("No se pudo guardar la propuesta", "Could not save the proposal"))
      setSubmitting(false)
    }
  }

  const handleRegenerate = () => {
    setProposalResult(null)
    setError(null)
    setCurrentStep(0)
  }

  useEffect(() => {
    return () => {
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
    }
  }, [])

  const scopeLabel = (scope: JurisdictionScope) => t(`jurisdiction.${scope}` as `jurisdiction.${typeof scope}`)

  return (
    <div className="max-w-4xl mx-auto">
      <AuthDialog />
      <Card className="border-2 border-border shadow-lg">
        <CardHeader className="text-center pb-4">
          <CardTitle className="font-heading flex items-center justify-center gap-3 text-2xl md:text-3xl">
            <Sparkles className="h-7 w-7 text-primary" />
            {t("ai.title")}
          </CardTitle>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {t("ai.subtitle")}
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Jurisdiction scope selector */}
          <div>
            <label className="text-sm font-semibold block mb-2">
              {t("jurisdiction.label")}
            </label>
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
                  disabled={isProcessing}
                >
                  <opt.icon className="h-3.5 w-3.5" />
                  {scopeLabel(opt.value)}
                </button>
              ))}
            </div>
          </div>

          {/* Comunidad Autónoma selector — shown for autonomica and below */}
          {(jurisdiction.scope === "autonomica" || jurisdiction.scope === "regional" || jurisdiction.scope === "local") && (
            <div>
              <label className="text-sm font-semibold block mb-2">
                {t("jurisdiction.autonomica")}
              </label>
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
                    disabled={isProcessing}
                  >
                    {ca.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Jurisdiction context badge */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Scale className="h-3.5 w-3.5" />
            <span>
              {tx("Marco legal: Constitución Española 1978 + Derecho de la UE", "Legal framework: Spanish Constitution 1978 + EU law")}
              {jurisdiction.comunidadAutonoma && (
                <> + {tx("Estatuto de Autonomía de", "Statute of Autonomy of")} {COMUNIDADES_AUTONOMAS.find((ca) => ca.id === jurisdiction.comunidadAutonoma)?.name}</>
              )}
            </span>
          </div>

          {/* Input */}
          <div>
            <label htmlFor="proposal-input" className="text-sm font-semibold block mb-2">
              {tx("¿Qué cambio legislativo te gustaría ver?", "What legislative change would you like to see?")}
            </label>
            <textarea
              id="proposal-input"
              placeholder={t("ai.placeholder")}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 500))}
              className="w-full min-h-32 p-4 bg-background border-2 border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
              disabled={isProcessing}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-muted-foreground">{input.length}/500</span>
              <Button
                onClick={handleGenerate}
                disabled={!input.trim() || isProcessing}
                className="bg-foreground text-background hover:bg-foreground/90 cursor-pointer"
                size="lg"
              >
                {isProcessing ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" /> {t("ai.generating")}</>
                ) : (
                  <><Sparkles className="h-4 w-4 mr-2" /> {t("ai.generate")}</>
                )}
              </Button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pipeline Animation + Result */}
      <AIProposalPipeline
        isProcessing={isProcessing}
        currentStep={currentStep}
        result={proposalResult}
        onSubmitForVote={handleSubmitForVote}
        isSubmitting={submitting}
        onRegenerate={handleRegenerate}
      />
    </div>
  )
}
