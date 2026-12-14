"use client"

// Turns a citizen's idea into a full AI proposal and publishes it. Shared by
// the landing-page modal and /proposals/new so both flows are the same.
// Generation starts on mount; remount (change `key`) to run it again.

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Scale } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useApp } from "@/components/app-provider"
import { useAuthGate } from "@/components/auth-gate"
import { AIProposalPipeline, type ProposalResult } from "@/components/ai-proposal-pipeline"
import { COMUNIDADES_AUTONOMAS } from "@/lib/laws/es/comunidades"
import { submitProposal } from "@/lib/submit-proposal"

const STEP_INTERVALS = [1800, 2200, 2800, 3200, 2500, 2000, 1500]

interface ProposalGeneratorProps {
  idea: string
  /** Called after the proposal is saved, before navigating to it. */
  onPublished?: () => void
}

export function ProposalGenerator({ idea, onPublished }: ProposalGeneratorProps) {
  const { jurisdiction } = useApp()
  const { requireAuth, AuthDialog } = useAuthGate()
  const router = useRouter()
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [proposalResult, setProposalResult] = useState<ProposalResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [runId, setRunId] = useState(0)
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const apiCompleteRef = useRef(false)
  const pendingResultRef = useRef<ProposalResult | null>(null)
  const currentStepRef = useRef(0)
  // Guards against React Strict Mode running the effect twice, which would pay for two AI calls.
  const startedRunRef = useRef<number | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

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

  // Generate on mount and on every "Regenerar"
  useEffect(() => {
    if (!idea.trim() || startedRunRef.current === runId) return
    startedRunRef.current = runId

    setIsProcessing(true)
    setProposalResult(null)
    setError(null)
    setCurrentStep(0)
    currentStepRef.current = 0
    apiCompleteRef.current = false
    pendingResultRef.current = null
    stepTimerRef.current = setTimeout(advanceStep, STEP_INTERVALS[0])

    const generate = async () => {
      try {
        const res = await fetch("/api/generate-proposal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idea, country: "ES", jurisdiction }),
        })

        if (!res.ok) {
          const data = await res.json().catch(() => ({ error: "Error desconocido" }))
          throw new Error(data.authorMessage || data.error || `API devolvió ${res.status}`)
        }

        const result: ProposalResult = await res.json()
        if (!mountedRef.current) return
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
        if (!mountedRef.current) return
        if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
        setError(err instanceof Error ? err.message : "Error al generar la propuesta")
        setIsProcessing(false)
        setCurrentStep(0)
      }
    }

    generate()
    // jurisdiction is read once per run on purpose: changing it mid-run must not restart.
  }, [idea, runId, advanceStep])

  const handleSubmitForVote = async () => {
    if (!requireAuth("proposal") || !proposalResult || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const { id } = await submitProposal(proposalResult, idea)
      onPublished?.()
      router.push(`/proposal/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la propuesta")
      setSubmitting(false)
    }
  }

  const handleRegenerate = () => setRunId((n) => n + 1)

  return (
    <>
      <AuthDialog />

      {/* The idea being processed */}
      <div className="mb-6 p-4 rounded-xl border border-border bg-muted/30">
        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-1">Tu idea</p>
        <p className="text-sm whitespace-pre-line">{idea}</p>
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

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-sm text-red-700 dark:text-red-400">
          {error}
          <Button variant="outline" size="sm" className="ml-3 cursor-pointer" onClick={handleRegenerate}>
            Reintentar
          </Button>
        </div>
      )}

      <AIProposalPipeline
        isProcessing={isProcessing}
        currentStep={currentStep}
        result={proposalResult}
        onSubmitForVote={handleSubmitForVote}
        isSubmitting={submitting}
        onRegenerate={handleRegenerate}
      />
    </>
  )
}
