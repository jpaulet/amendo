"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuthGate } from "@/components/auth-gate"
import { useApp } from "@/components/app-provider"
import { Loader2, Sparkles, Globe } from "lucide-react"
import { AIProposalPipeline, type ProposalResult } from "@/components/ai-proposal-pipeline"

const countries = [
  { code: "ES", name: "Spain", flag: "\uD83C\uDDEA\uD83C\uDDF8" },
  { code: "US", name: "United States", flag: "\uD83C\uDDFA\uD83C\uDDF8" },
  { code: "FR", name: "France", flag: "\uD83C\uDDEB\uD83C\uDDF7" },
  { code: "DE", name: "Germany", flag: "\uD83C\uDDE9\uD83C\uDDEA" },
  { code: "UK", name: "United Kingdom", flag: "\uD83C\uDDEC\uD83C\uDDE7" },
  { code: "CA", name: "Canada", flag: "\uD83C\uDDE8\uD83C\uDDE6" },
  { code: "AU", name: "Australia", flag: "\uD83C\uDDE6\uD83C\uDDFA" },
  { code: "JP", name: "Japan", flag: "\uD83C\uDDEF\uD83C\uDDF5" },
  { code: "BR", name: "Brazil", flag: "\uD83C\uDDE7\uD83C\uDDF7" },
  { code: "IN", name: "India", flag: "\uD83C\uDDEE\uD83C\uDDF3" },
]

const STEP_INTERVALS = [2200, 2800, 3200, 3500, 2000, 1500]

export function AILawEditor() {
  const [input, setInput] = useState("")
  const { selectedCountry, setSelectedCountry } = useApp()
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [proposalResult, setProposalResult] = useState<ProposalResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { requireAuth, AuthDialog } = useAuthGate()
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const apiCompleteRef = useRef(false)
  const pendingResultRef = useRef<ProposalResult | null>(null)
  const currentStepRef = useRef(0)
  const autoGenerateRef = useRef(false)

  // Listen for custom events from example cards and home page
  useEffect(() => {
    const inputHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (typeof detail === "string") {
        setInput(detail)
        // If we get input via event and have an autoGenerate flag, start generation
        if (autoGenerateRef.current) {
          autoGenerateRef.current = false
        }
      }
    }
    const countryHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (typeof detail === "string") {
        setSelectedCountry(detail)
      }
    }
    const autoGenerateHandler = (e: Event) => {
      autoGenerateRef.current = true
    }
    window.addEventListener("setAIInput", inputHandler)
    window.addEventListener("setAICountry", countryHandler)
    window.addEventListener("autoGenerate", autoGenerateHandler)
    return () => {
      window.removeEventListener("setAIInput", inputHandler)
      window.removeEventListener("setAICountry", countryHandler)
      window.removeEventListener("autoGenerate", autoGenerateHandler)
    }
  }, [setSelectedCountry])

  // Advance pipeline steps with timing
  const advanceStep = useCallback(() => {
    const nextStep = currentStepRef.current + 1

    // If API is done, fast-forward remaining steps
    if (apiCompleteRef.current && nextStep >= 5) {
      currentStepRef.current = 6
      setCurrentStep(6)
      // Short delay then show result
      setTimeout(() => {
        setProposalResult(pendingResultRef.current)
        setIsProcessing(false)
      }, 800)
      return
    }

    if (nextStep < 6) {
      currentStepRef.current = nextStep
      setCurrentStep(nextStep)
      // If API is done and we're at step 4+, speed up
      const interval = apiCompleteRef.current
        ? Math.min(STEP_INTERVALS[nextStep], 800)
        : STEP_INTERVALS[nextStep]
      stepTimerRef.current = setTimeout(advanceStep, interval)
    } else if (apiCompleteRef.current) {
      // All steps done and API complete
      currentStepRef.current = 6
      setCurrentStep(6)
      setTimeout(() => {
        setProposalResult(pendingResultRef.current)
        setIsProcessing(false)
      }, 800)
    } else {
      // Steps exhausted but API not done yet — hold on step 5
      currentStepRef.current = 5
      setCurrentStep(5)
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

    // Start pipeline animation
    stepTimerRef.current = setTimeout(advanceStep, STEP_INTERVALS[0])

    // Call the API
    try {
      const res = await fetch("/api/generate-proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: input, country: selectedCountry }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: "Unknown error" }))
        throw new Error(data.error || `API returned ${res.status}`)
      }

      const result: ProposalResult = await res.json()
      pendingResultRef.current = result
      apiCompleteRef.current = true

      // If pipeline animation is already at or past step 5, finalize now
      if (currentStepRef.current >= 5) {
        if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
        setCurrentStep(6)
        setTimeout(() => {
          setProposalResult(result)
          setIsProcessing(false)
        }, 800)
      }
      // Otherwise, advanceStep will handle it when it catches up
    } catch (err) {
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
      setError(err instanceof Error ? err.message : "Failed to generate proposal")
      setIsProcessing(false)
      setCurrentStep(0)
    }
  }

  const handleSubmitForVote = () => {
    if (!requireAuth("proposal")) return
    // TODO: Submit to /api/proposals
  }

  const handleRegenerate = () => {
    setProposalResult(null)
    setError(null)
    setCurrentStep(0)
  }

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
    }
  }, [])

  return (
    <div className="max-w-4xl mx-auto">
      <AuthDialog />
      <Card className="border-2 border-border shadow-lg">
        <CardHeader className="text-center pb-4">
          <CardTitle className="font-heading flex items-center justify-center gap-3 text-2xl md:text-3xl">
            <Sparkles className="h-7 w-7 text-primary" />
            AI Constitutional Amendment Creator
          </CardTitle>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Transform your ideas into constitutional language. Just write in plain words below.
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Country selector */}
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Country:</span>
            <div className="flex gap-1.5 flex-wrap">
              {countries.map((c) => (
                <button
                  key={c.code}
                  onClick={() => setSelectedCountry(c.code)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    selectedCountry === c.code
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80"
                  }`}
                  disabled={isProcessing}
                >
                  {c.flag} {c.code}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div>
            <label htmlFor="proposal-input" className="text-sm font-semibold block mb-2">
              What constitutional change would you like to see?
            </label>
            <textarea
              id="proposal-input"
              placeholder="Example: 'Everyone should have the right to high-speed internet access' or 'Workers should have a guaranteed 4-day work week'"
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 500))}
              className="w-full min-h-32 p-4 bg-background border-2 border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
              disabled={isProcessing}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-muted-foreground">{input.length}/500 characters</span>
              <Button
                onClick={handleGenerate}
                disabled={!input.trim() || isProcessing}
                className="bg-foreground text-background hover:bg-foreground/90 cursor-pointer"
                size="lg"
              >
                {isProcessing ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Processing...</>
                ) : (
                  <><Sparkles className="h-4 w-4 mr-2" /> Generate Amendment</>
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
        onRegenerate={handleRegenerate}
      />
    </div>
  )
}
