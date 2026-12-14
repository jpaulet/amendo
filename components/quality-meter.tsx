"use client"

import { useMemo } from "react"
import { evaluateProposalQuality, QUALITY_THRESHOLD, type QualityResult } from "@/lib/proposal-quality"
import { useI18n } from "@/lib/i18n/provider"
import { CheckCircle2, XCircle, AlertTriangle, Lightbulb, TrendingUp } from "lucide-react"

interface QualityMeterProps {
  text: string
  title?: string
  /** Compact mode for hero input (less detail) */
  compact?: boolean
}

const LEVEL_CONFIG = {
  insufficient: { color: "text-red-500", bg: "bg-red-500", ring: "stroke-red-500", label: "Insuficiente", labelEn: "Insufficient" },
  low: { color: "text-orange-500", bg: "bg-orange-500", ring: "stroke-orange-500", label: "Baja", labelEn: "Low" },
  acceptable: { color: "text-amber-500", bg: "bg-amber-500", ring: "stroke-amber-500", label: "Aceptable", labelEn: "Acceptable" },
  good: { color: "text-emerald-500", bg: "bg-emerald-500", ring: "stroke-emerald-500", label: "Buena", labelEn: "Good" },
  excellent: { color: "text-green-500", bg: "bg-green-500", ring: "stroke-green-500", label: "Excelente", labelEn: "Excellent" },
}

export function QualityMeter({ text, title, compact = false }: QualityMeterProps) {
  const { locale } = useI18n()
  const lang = locale === "en" ? "en" : "es"
  const result = useMemo(() => evaluateProposalQuality(text, title, lang), [text, title, lang])
  const config = LEVEL_CONFIG[result.level]

  // Don't show anything if empty
  if (!text.trim()) return null

  // Compact version for hero
  if (compact) {
    return <CompactMeter result={result} config={config} />
  }

  // Full version for /proposals/new
  return <FullMeter result={result} config={config} />
}

function CompactMeter({ result, config }: { result: QualityResult; config: typeof LEVEL_CONFIG.good }) {
  const failedTips = result.criteria.filter((c) => !c.passed && c.tip)

  return (
    <div className="space-y-2.5">
      {/* Score bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${config.bg}`}
            style={{ width: `${result.score}%` }}
          />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`text-sm font-bold font-mono ${config.color}`}>{result.score}</span>
          <span className="text-[10px] text-muted-foreground">/100</span>
        </div>
      </div>

      {/* Status + first tip */}
      {!result.passed && failedTips.length > 0 && (
        <div className="flex items-start gap-2 text-xs">
          <Lightbulb className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
          <span className="text-muted-foreground">{failedTips[0].tip}</span>
        </div>
      )}
      {result.passed && (
        <div className="flex items-center gap-1.5 text-xs">
          <CheckCircle2 className={`h-3.5 w-3.5 ${config.color}`} />
          <span className={config.color}>{result.summary}</span>
        </div>
      )}
    </div>
  )
}

function FullMeter({ result, config }: { result: QualityResult; config: typeof LEVEL_CONFIG.good }) {
  const { tx } = useI18n()
  const failedTips = result.criteria.filter((c) => !c.passed && c.tip)

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      {/* Header with score */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-semibold">{tx("Calidad de la propuesta", "Proposal quality")}</span>
        </div>
        <div className="flex items-center gap-2">
          <ScoreRing score={result.score} config={config} size={40} />
          <div className="text-right">
            <div className={`text-lg font-bold font-mono leading-none ${config.color}`}>{result.score}</div>
            <div className="text-[10px] text-muted-foreground">{tx("de 100", "of 100")}</div>
          </div>
        </div>
      </div>

      {/* Criteria breakdown */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
        {result.criteria.map((c) => (
          <div key={c.id} className="flex items-center gap-2">
            {c.passed ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            ) : (
              <XCircle className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
            )}
            <span className={`text-xs ${c.passed ? "text-foreground" : "text-muted-foreground"}`}>
              {c.label}
            </span>
            <span className="text-[10px] font-mono text-muted-foreground ml-auto">
              {c.score}/{c.maxScore}
            </span>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${config.bg}`}
            style={{ width: `${result.score}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
          <span>{tx("Mínimo", "Minimum")}: {QUALITY_THRESHOLD}</span>
          <span>{tx(config.label, config.labelEn)}</span>
        </div>
      </div>

      {/* Tips for improvement */}
      {failedTips.length > 0 && !result.passed && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{tx("Para publicar, mejora estos puntos:", "To publish, improve these points:")}</span>
          </div>
          <ul className="space-y-1.5">
            {failedTips.slice(0, 3).map((c) => (
              <li key={c.id} className="flex items-start gap-2 text-xs text-muted-foreground">
                <Lightbulb className="h-3 w-3 text-amber-500 mt-0.5 shrink-0" />
                <span><strong className="text-foreground">{c.label}:</strong> {c.tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Passed message */}
      {result.passed && (
        <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-3 py-2 border border-emerald-200 dark:border-emerald-800/30">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{result.summary}</span>
        </div>
      )}
    </div>
  )
}

function ScoreRing({ score, config, size = 40 }: { score: number; config: typeof LEVEL_CONFIG.good; size?: number }) {
  const r = (size - 6) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference - (score / 100) * circumference

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" strokeWidth={3}
        className="stroke-muted"
      />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className={`${config.ring} transition-all duration-500 ease-out`}
      />
    </svg>
  )
}

/** Hook for checking if quality passes threshold */
export function useProposalQuality(text: string, title?: string) {
  const { locale } = useI18n()
  const lang = locale === "en" ? "en" : "es"
  return useMemo(() => evaluateProposalQuality(text, title, lang), [text, title, lang])
}
