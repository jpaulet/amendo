"use client"

import { useState, useEffect, useRef } from "react"
import {
  Brain, Search, Scale, FileText, Users, CheckCircle,
  Loader2, ChevronRight, ExternalLink, Target, TrendingUp,
  Lightbulb, Vote, ArrowRight, ShieldAlert, ShieldCheck,
  AlertTriangle, Tag, Heart, Ban,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export interface SimilarLaw {
  name: string
  country: string
  description: string
}

export interface ContentFlag {
  category: string
  severity: string
  reason: string
  suggestedAction?: string
}

export interface ProposalResult {
  title: string
  legalText: string
  category: string
  summary: string
  votingQuestion: string
  similarLaws: SimilarLaw[]
  objectives: string[]
  estimatedImpact: string
  possibleAlternatives: string[]
  supportGroups: string[]
  // Moderation fields
  status?: "APPROVED" | "FLAGGED" | "BLOCKED"
  flags?: ContentFlag[]
  labels?: string[]
  constitutionalCompatibility?: number
  humanRightsAssessment?: string
  vulnerablePopulationsImpact?: string
  requiresHumanReview?: boolean
  authorMessage?: string | null
}

interface PipelineProps {
  isProcessing: boolean
  currentStep: number
  result: ProposalResult | null
  onSubmitForVote?: () => void
  onRegenerate?: () => void
}

const PIPELINE_STEPS = [
  { label: "Pre-evaluando contenido...", icon: ShieldCheck, detail: "Verificando contra el marco de derechos humanos" },
  { label: "Analizando tu idea...", icon: Brain, detail: "Entendiendo intención, derechos e implicaciones" },
  { label: "Buscando leyes similares...", icon: Search, detail: "Escaneando bases de datos legales" },
  { label: "Revisando el marco legal...", icon: Scale, detail: "Mapeando procedimientos constitucionales" },
  { label: "Generando texto legal...", icon: FileText, detail: "Redactando SECCIONES formales" },
  { label: "Evaluando impacto en derechos humanos...", icon: Heart, detail: "Evaluando poblaciones vulnerables y compatibilidad con la DUDH" },
  { label: "Compilando propuesta final...", icon: CheckCircle, detail: "Ensamblando paquete legislativo completo con etiquetas" },
]

function TypingText({ text, speed = 30 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = useState("")
  const indexRef = useRef(0)

  useEffect(() => {
    setDisplayed("")
    indexRef.current = 0
    const interval = setInterval(() => {
      if (indexRef.current < text.length) {
        setDisplayed(text.slice(0, indexRef.current + 1))
        indexRef.current++
      } else {
        clearInterval(interval)
      }
    }, speed)
    return () => clearInterval(interval)
  }, [text, speed])

  return (
    <span>
      {displayed}
      {displayed.length < text.length && (
        <span className="inline-block w-1.5 h-4 bg-green-400 ml-0.5 animate-pulse" />
      )}
    </span>
  )
}

function StepRow({
  step,
  index,
  status,
}: {
  step: (typeof PIPELINE_STEPS)[number]
  index: number
  status: "pending" | "active" | "done"
}) {
  const Icon = step.icon

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-lg transition-all duration-500 ${
        status === "active"
          ? "bg-green-900/40 border border-green-500/30"
          : status === "done"
          ? "bg-green-900/20 border border-green-500/10"
          : "opacity-40"
      }`}
    >
      {/* Status indicator */}
      <div className="flex-shrink-0 mt-0.5">
        {status === "done" ? (
          <CheckCircle className="h-5 w-5 text-green-400" />
        ) : status === "active" ? (
          <Loader2 className="h-5 w-5 text-green-400 animate-spin" />
        ) : (
          <div className="h-5 w-5 rounded-full border border-green-800/50 flex items-center justify-center">
            <span className="text-[10px] text-green-800 font-mono">{index + 1}</span>
          </div>
        )}
      </div>

      {/* Icon */}
      <Icon
        className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
          status === "active" ? "text-green-300" : status === "done" ? "text-green-500/70" : "text-green-900"
        }`}
      />

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div
          className={`font-mono text-sm ${
            status === "active" ? "text-green-300" : status === "done" ? "text-green-500/70" : "text-green-900"
          }`}
        >
          {status === "active" ? <TypingText text={step.label} speed={25} /> : step.label}
        </div>
        {status === "active" && (
          <div className="font-mono text-[11px] text-green-600/60 mt-0.5">{step.detail}</div>
        )}
        {status === "done" && (
          <div className="font-mono text-[11px] text-green-700/40 mt-0.5">completado</div>
        )}
      </div>

      {/* Timestamp */}
      {status !== "pending" && (
        <span className="font-mono text-[10px] text-green-700/40 flex-shrink-0 mt-1">
          {status === "done" ? "OK" : "..."}
        </span>
      )}
    </div>
  )
}

export function AIProposalPipeline({ isProcessing, currentStep, result, onSubmitForVote, onRegenerate }: PipelineProps) {
  const [showResult, setShowResult] = useState(false)

  useEffect(() => {
    if (result && !isProcessing) {
      const timer = setTimeout(() => setShowResult(true), 600)
      return () => clearTimeout(timer)
    } else {
      setShowResult(false)
    }
  }, [result, isProcessing])

  if (!isProcessing && !result) return null

  return (
    <div className="mt-8 space-y-6">
      {/* Pipeline Terminal */}
      {(isProcessing || (result && !showResult)) && (
        <div className="rounded-xl overflow-hidden border border-green-900/30 shadow-2xl shadow-green-900/10">
          {/* Terminal header */}
          <div className="bg-gray-950 px-4 py-2.5 flex items-center gap-2 border-b border-green-900/20">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <div className="w-3 h-3 rounded-full bg-green-500/70" />
            </div>
            <span className="font-mono text-[11px] text-green-600/60 ml-2">
              democracy-ai-pipeline v2.0 -- generando propuesta
            </span>
          </div>

          {/* Terminal body */}
          <div className="bg-gray-950/95 p-4 space-y-1.5">
            <div className="font-mono text-[11px] text-green-700/50 mb-3">
              $ ai-pipeline --generar --modo=enmienda-constitucional
            </div>
            {PIPELINE_STEPS.map((step, i) => {
              let status: "pending" | "active" | "done" = "pending"
              if (i < currentStep) status = "done"
              else if (i === currentStep) status = "active"
              return <StepRow key={i} step={step} index={i} status={status} />
            })}
            {currentStep >= PIPELINE_STEPS.length && (
              <div className="font-mono text-sm text-green-400 mt-3 px-4 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Pipeline completo. Mostrando resultados...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Result display */}
      {showResult && result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {/* Title + Summary */}
          <Card className="border-2 border-primary/20 shadow-xl">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Badge className="mb-2 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800/30">
                    Generado por IA
                  </Badge>
                  <CardTitle className="font-heading text-xl md:text-2xl leading-tight">
                    {result.title}
                  </CardTitle>
                </div>
                <Badge variant="secondary" className="flex-shrink-0">{result.category}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{result.summary}</p>
            </CardContent>
          </Card>

          {/* Moderation Status Banner */}
          {result.status && result.status !== "APPROVED" && (
            <Card className={`border-2 ${
              result.status === "BLOCKED"
                ? "border-red-300 dark:border-red-800/50 bg-red-50/50 dark:bg-red-900/10"
                : "border-amber-300 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-900/10"
            }`}>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  {result.status === "BLOCKED" ? (
                    <Ban className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <h4 className="font-heading font-semibold text-sm mb-1">
                      {result.status === "BLOCKED" ? "Contenido bloqueado" : "Contenido marcado para revisión"}
                    </h4>
                    {result.authorMessage && (
                      <p className="text-sm text-muted-foreground mb-3">{result.authorMessage}</p>
                    )}
                    {result.flags && result.flags.length > 0 && (
                      <div className="space-y-2 mt-2">
                        {result.flags.map((flag, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm bg-background/50 p-2.5 rounded-md border border-border/50">
                            <ShieldAlert className={`h-4 w-4 flex-shrink-0 mt-0.5 ${
                              flag.severity === "CRITICAL" ? "text-red-500" :
                              flag.severity === "HIGH" ? "text-orange-500" :
                              "text-amber-500"
                            }`} />
                            <div>
                              <span className="font-medium">{flag.category.replace(/_/g, " ")}</span>
                              <Badge variant="outline" className={`ml-2 text-[10px] py-0 ${
                                flag.severity === "CRITICAL" ? "border-red-300 text-red-600" :
                                flag.severity === "HIGH" ? "border-orange-300 text-orange-600" :
                                "border-amber-300 text-amber-600"
                              }`}>{flag.severity}</Badge>
                              <p className="text-xs text-muted-foreground mt-0.5">{flag.reason}</p>
                              {flag.suggestedAction && (
                                <p className="text-xs text-primary mt-1">{flag.suggestedAction}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Content Labels */}
          {result.labels && result.labels.length > 0 && result.labels[0] !== "CLEAN" && (
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="h-4 w-4 text-muted-foreground" />
              {result.labels.map((label, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {label.replace(/_/g, " ")}
                </Badge>
              ))}
            </div>
          )}

          {/* Constitutional Compatibility + Human Rights Assessment */}
          {(result.constitutionalCompatibility != null || result.humanRightsAssessment) && (
            <div className="grid md:grid-cols-2 gap-6">
              {result.constitutionalCompatibility != null && (
                <Card className="border border-primary/10">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <ShieldCheck className="h-5 w-5 text-primary" />
                      <h4 className="font-heading font-semibold text-sm">Compatibilidad constitucional</h4>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${
                            result.constitutionalCompatibility >= 0.7 ? "bg-green-500" :
                            result.constitutionalCompatibility >= 0.4 ? "bg-amber-500" :
                            "bg-red-500"
                          }`}
                          style={{ width: `${result.constitutionalCompatibility * 100}%` }}
                        />
                      </div>
                      <span className="font-mono text-sm font-medium">
                        {Math.round(result.constitutionalCompatibility * 100)}%
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}
              {result.humanRightsAssessment && (
                <Card className="border border-primary/10">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <Heart className="h-5 w-5 text-primary" />
                      <h4 className="font-heading font-semibold text-sm">Evaluación de derechos humanos</h4>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{result.humanRightsAssessment}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Vulnerable Populations Impact */}
          {result.vulnerablePopulationsImpact && (
            <Card className="border border-primary/10">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <Users className="h-5 w-5 text-accent" />
                  <h4 className="font-heading font-semibold text-sm">Impacto en poblaciones vulnerables</h4>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{result.vulnerablePopulationsImpact}</p>
              </CardContent>
            </Card>
          )}

          {/* Approved Status Badge */}
          {result.status === "APPROVED" && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30">
              <ShieldCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-green-700 dark:text-green-300">
                Contenido aprobado — no se detectaron vulneraciones de derechos humanos
              </span>
              {result.requiresHumanReview && (
                <Badge variant="outline" className="ml-auto text-[10px] border-amber-300 text-amber-600">
                  Revisión humana pendiente
                </Badge>
              )}
            </div>
          )}

          {/* Legal Text */}
          <Card className="border border-primary/10">
            <CardHeader className="pb-2">
              <CardTitle className="font-heading text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Texto legal oficial
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 dark:bg-gray-900/50 p-5 rounded-lg font-mono text-sm whitespace-pre-line border-l-4 border-primary leading-relaxed">
                {result.legalText}
              </div>
            </CardContent>
          </Card>

          {/* Objectives + Impact side by side */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Objectives */}
            <Card className="border border-primary/10">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-lg flex items-center gap-2">
                  <Target className="h-5 w-5 text-accent" />
                  Objetivos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <ChevronRight className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Estimated Impact */}
            <Card className="border border-primary/10">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-brand-green" />
                  Impacto estimado
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">{result.estimatedImpact}</p>
              </CardContent>
            </Card>
          </div>

          {/* Similar Laws */}
          {result.similarLaws && result.similarLaws.length > 0 && (
            <Card className="border border-primary/10">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-lg flex items-center gap-2">
                  <Search className="h-5 w-5 text-primary" />
                  Leyes y precedentes similares
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {result.similarLaws.map((law, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 dark:bg-gray-900/30 border border-border/50"
                    >
                      <ExternalLink className="h-4 w-4 text-primary flex-shrink-0 mt-1" />
                      <div>
                        <div className="font-medium text-sm">
                          {law.name}
                          <Badge variant="outline" className="ml-2 text-[10px] py-0">{law.country}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{law.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Alternatives + Support Groups side by side */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Possible Alternatives */}
            {result.possibleAlternatives && result.possibleAlternatives.length > 0 && (
              <Card className="border border-primary/10">
                <CardHeader className="pb-2">
                  <CardTitle className="font-heading text-lg flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-orange-500" />
                    Alternativas posibles
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.possibleAlternatives.map((alt, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <ArrowRight className="h-4 w-4 text-orange-400 flex-shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{alt}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Support Groups */}
            {result.supportGroups && result.supportGroups.length > 0 && (
              <Card className="border border-primary/10">
                <CardHeader className="pb-2">
                  <CardTitle className="font-heading text-lg flex items-center gap-2">
                    <Users className="h-5 w-5 text-accent" />
                    Grupos de apoyo potenciales
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {result.supportGroups.map((group, i) => (
                      <Badge key={i} variant="secondary" className="text-xs py-1 px-3">
                        {group}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Voting Question */}
          <Card className="border-2 border-orange-200 dark:border-orange-800/30 bg-orange-50/50 dark:bg-orange-900/10">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <Vote className="h-5 w-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-heading font-semibold text-sm mb-1">Pregunta de votación</h4>
                  <p className="text-sm italic text-muted-foreground">&ldquo;{result.votingQuestion}&rdquo;</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              className="bg-foreground text-background hover:bg-foreground/90 cursor-pointer"
              onClick={onSubmitForVote}
            >
              <Vote className="h-4 w-4 mr-2" /> Enviar a votación comunitaria
            </Button>
            <Button variant="outline" onClick={onRegenerate} className="cursor-pointer">
              Editar y regenerar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
