"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { useI18n } from "@/lib/i18n/provider"
import { useAuth } from "@/components/auth-provider"
import { useAuthGate } from "@/components/auth-gate"
import { useApp, type JurisdictionScope } from "@/components/app-provider"
import { ProposalGenerator } from "@/components/proposal-generator"
import { COMUNIDADES_AUTONOMAS } from "@/lib/laws/es/comunidades"
import { STAGES, type ProposalStage } from "@/lib/proposal-lifecycle"
import { getLevelForXP, canCreateBorradorDirectly, canCreateProposalDirectly } from "@/lib/reputation"
import { QualityMeter, useProposalQuality } from "@/components/quality-meter"
import {
  ArrowLeft, Sparkles, FileText, Scale, MapPin, Building2, ChevronRight,
  Lightbulb, FileEdit, Lock, Award,
} from "lucide-react"

const SCOPE_OPTIONS: { value: JurisdictionScope; label: string; icon: typeof MapPin }[] = [
  { value: "local", label: "Local (Municipio)", icon: MapPin },
  { value: "regional", label: "Regional (Provincia)", icon: MapPin },
  { value: "autonomica", label: "Comunidad Autónoma", icon: Building2 },
  { value: "nacional", label: "Nacional (España)", icon: Scale },
]

const MAX_IDEA_LENGTH = 1500

export default function NewProposalPage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { requireAuth, AuthDialog } = useAuthGate()
  const { jurisdiction, setJurisdiction } = useApp()
  const [idea, setIdea] = useState("")
  // The idea snapshot being generated; null while the user is still writing.
  const [submittedIdea, setSubmittedIdea] = useState<string | null>(null)

  const quality = useProposalQuality(idea)
  const userXP = user?.xp || 0
  const userLevel = getLevelForXP(userXP)

  // Mirrors the server, which decides the stage from the author's reputation.
  const canCreateBorrador = canCreateBorradorDirectly(userXP)
  const canCreatePropuesta = canCreateProposalDirectly(userXP)
  const targetStage: ProposalStage = canCreatePropuesta ? "propuesta" : canCreateBorrador ? "borrador" : "idea"
  const stageConfig = STAGES[targetStage]

  const handleGenerate = () => {
    if (!idea.trim() || !quality.passed) return
    if (!requireAuth("proposal")) return
    setSubmittedIdea(idea.trim())
  }

  return (
    <div className="min-h-screen py-8">
      <AuthDialog />
      <div className="container mx-auto px-4 max-w-4xl">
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

        {submittedIdea ? (
          <div>
            <Button variant="ghost" size="sm" className="mb-4 -ml-2 cursor-pointer" onClick={() => setSubmittedIdea(null)}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Editar idea
            </Button>
            <ProposalGenerator idea={submittedIdea} />
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-2xl">¿Qué debería cambiar?</CardTitle>
              <p className="text-sm text-muted-foreground">
                Escribe tu idea y la IA te ayudará a convertirla en una propuesta concreta, clara y debatible.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border border-border rounded-xl bg-card shadow-sm overflow-hidden">
                <textarea
                  id="idea"
                  aria-label="¿Qué debería cambiar?"
                  placeholder="Describe el problema, qué cambiarías y a quién beneficiaría."
                  value={idea}
                  onChange={(e) => setIdea(e.target.value.slice(0, MAX_IDEA_LENGTH))}
                  className="w-full min-h-[180px] p-5 bg-transparent text-base resize-none focus:outline-none placeholder:text-muted-foreground/40"
                />
                {idea.trim().length > 0 && (
                  <div className="px-5 pb-3">
                    <QualityMeter text={idea} compact />
                  </div>
                )}
                <div className="flex items-center justify-between px-5 py-3 border-t border-border bg-muted/30">
                  <span className="text-[11px] font-mono text-muted-foreground">{idea.length}/{MAX_IDEA_LENGTH}</span>
                  <Button
                    onClick={handleGenerate}
                    disabled={!idea.trim() || !quality.passed}
                    className="bg-foreground text-background hover:bg-foreground/90 cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generar propuesta
                  </Button>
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
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
