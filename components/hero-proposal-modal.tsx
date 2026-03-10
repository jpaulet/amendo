"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { useApp, type JurisdictionScope } from "@/components/app-provider"
import { useAuthGate } from "@/components/auth-gate"
import { AIProposalPipeline, type ProposalResult } from "@/components/ai-proposal-pipeline"
import { X, Scale, MapPin, Building2 } from "lucide-react"
import { COMUNIDADES_AUTONOMAS } from "@/lib/laws/es/comunidades"
import { useI18n } from "@/lib/i18n/provider"

const SCOPE_OPTIONS: { value: JurisdictionScope; icon: typeof MapPin }[] = [
  { value: "local", icon: MapPin },
  { value: "regional", icon: MapPin },
  { value: "autonomica", icon: Building2 },
  { value: "nacional", icon: Scale },
]

const STEP_INTERVALS = [1800, 2200, 2800, 3200, 2500, 2000, 1500]

interface HeroProposalModalProps {
  idea: string
  open: boolean
  onClose: () => void
}

export function HeroProposalModal({ idea, open, onClose }: HeroProposalModalProps) {
  const { jurisdiction, setJurisdiction } = useApp()
  const { t } = useI18n()
  const { requireAuth, AuthDialog } = useAuthGate()
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [proposalResult, setProposalResult] = useState<ProposalResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const apiCompleteRef = useRef(false)
  const pendingResultRef = useRef<ProposalResult | null>(null)
  const currentStepRef = useRef(0)
  const hasStartedRef = useRef(false)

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

  // Start generation when modal opens with an idea
  useEffect(() => {
    if (!open || !idea.trim() || hasStartedRef.current) return
    hasStartedRef.current = true

    const generate = async () => {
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
            idea,
            country: "ES",
            jurisdiction,
          }),
        })

        if (!res.ok) {
          const data = await res.json().catch(() => ({ error: "Error desconocido" }))
          throw new Error(data.error || `API devolvió ${res.status}`)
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
        setError(err instanceof Error ? err.message : "Error al generar la propuesta")
        setIsProcessing(false)
        setCurrentStep(0)
      }
    }

    generate()
  }, [open, idea, advanceStep, jurisdiction])

  // Reset when modal closes
  useEffect(() => {
    if (!open) {
      hasStartedRef.current = false
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
    }
  }, [open])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
    }
  }, [])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [open, onClose])

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => { document.body.style.overflow = "" }
  }, [open])

  if (!open) return null

  const handleSubmitForVote = () => {
    if (!requireAuth("proposal")) return
    // TODO: Submit to /api/proposals and redirect
  }

  const handleRegenerate = () => {
    setProposalResult(null)
    setError(null)
    setCurrentStep(0)
    hasStartedRef.current = false
  }

  const scopeLabel = (scope: JurisdictionScope) => t(`jurisdiction.${scope}` as `jurisdiction.${typeof scope}`)

  return (
    <>
      <AuthDialog />
      {/* Backdrop */}
      <div className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-[61] overflow-y-auto">
        <div className="flex min-h-full items-start justify-center p-4 pt-[5vh]">
          <div
            className="relative w-full max-w-4xl bg-background border border-border rounded-2xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-border bg-background/95 backdrop-blur rounded-t-2xl">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Motor de Políticas con IA</p>
                <h2 className="font-heading text-lg font-bold">Generando propuesta legislativa</h2>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose} className="cursor-pointer -mr-2">
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Modal body */}
            <div className="p-6">
              {/* Show the idea being processed */}
              <div className="mb-6 p-4 rounded-xl border border-border bg-muted/30">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-1">Tu idea</p>
                <p className="text-sm">{idea}</p>
                <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                  <Scale className="h-3.5 w-3.5" />
                  <span>
                    Marco legal: Constitución Española 1978 + Derecho de la UE
                    {jurisdiction.comunidadAutonoma && (
                      <> + Estatuto de Autonomía de {COMUNIDADES_AUTONOMAS.find((ca) => ca.id === jurisdiction.comunidadAutonoma)?.name}</>
                    )}
                  </span>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-sm text-red-700 dark:text-red-400">
                  {error}
                  <Button variant="outline" size="sm" className="ml-3 cursor-pointer" onClick={handleRegenerate}>
                    Reintentar
                  </Button>
                </div>
              )}

              {/* Pipeline + Result */}
              <AIProposalPipeline
                isProcessing={isProcessing}
                currentStep={currentStep}
                result={proposalResult}
                onSubmitForVote={handleSubmitForVote}
                onRegenerate={handleRegenerate}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
