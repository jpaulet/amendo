"use client"

import {
  AlertTriangle, CheckCircle2, Coins, FileText, Gavel, Scale,
  ShieldAlert, ShieldCheck, Target, TrendingUp, Users, Vote, XCircle,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  BENEFIT_KINDS, ETHICS_CHECKS, PROPOSAL_TYPES, formatEstimate,
  type EthicsStatus, type LegalChangeAction, type ProposalBallot,
} from "@/lib/proposal-ballot"
import { useI18n } from "@/lib/i18n/provider"
import { categoryLabel } from "@/lib/categories"

// English display labels; the stored values stay in Spanish.
const PROPOSAL_TYPES_EN: Record<keyof typeof PROPOSAL_TYPES, { label: string; description: string }> = {
  cambio_legal: { label: "Legal change", description: "Amends, adds or repeals a rule (law, decree, bylaw)." },
  iniciativa: { label: "Initiative", description: "A concrete government programme that needs no change in the law." },
  estrategia: { label: "Strategy", description: "A medium/long-term public plan with goals and priorities." },
  mejora_servicio: { label: "Service improvement", description: "A change in how a public service is delivered: processes, deadlines, support." },
  presupuestaria: { label: "Budget", description: "Reallocates, creates or cuts a public spending or revenue line." },
}
const BENEFIT_KINDS_EN: Record<keyof typeof BENEFIT_KINDS, string> = {
  ahorro: "Cost saving", tiempo: "Time saving", servicio: "Better public service",
  proceso: "Process improvement", social: "Social impact", ambiental: "Environmental impact",
}
const ETHICS_CHECKS_EN: Record<keyof typeof ETHICS_CHECKS, string> = {
  racismo: "Racism or xenophobia",
  sexismo: "Sexism or gender discrimination",
  lgtbifobia: "Homophobia or LGBTI-phobia",
  discriminacion: "Other discrimination (religion, disability, age, origin)",
  violencia: "Violence or incitement to hatred",
  derechos_fundamentales: "Curtailing fundamental rights",
}
const CONFIDENCE_LABEL_EN = { alta: "high confidence", media: "medium confidence", baja: "low confidence" } as const
const ACTION_LABEL_EN: Record<LegalChangeAction, string> = { modificar: "Amend", añadir: "Add", derogar: "Repeal", nueva_norma: "New rule" }
const ETHICS_LABEL_EN = { ok: "No conflict", riesgo: "Risk", conflicto: "Conflict" } as const

const CONFIDENCE_LABEL = { alta: "confianza alta", media: "confianza media", baja: "confianza baja" } as const

const ACTION_LABEL: Record<LegalChangeAction, string> = {
  modificar: "Modificar",
  añadir: "Añadir",
  derogar: "Derogar",
  nueva_norma: "Nueva norma",
}

const ETHICS_STYLE: Record<EthicsStatus, { icon: typeof CheckCircle2; className: string; label: string }> = {
  ok: { icon: CheckCircle2, className: "text-green-600 dark:text-green-400", label: "Sin conflicto" },
  riesgo: { icon: AlertTriangle, className: "text-amber-600 dark:text-amber-400", label: "Riesgo" },
  conflicto: { icon: XCircle, className: "text-red-600 dark:text-red-400", label: "Conflicto" },
}

function Section({ icon: Icon, label, children }: { icon: typeof Target; label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h4 className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{label}</h4>
      </div>
      {children}
    </div>
  )
}

export function ProposalBallotView({ ballot, category, summary }: { ballot: ProposalBallot; category?: string; summary?: string }) {
  const { locale, tx } = useI18n()
  const en = locale === "en"
  const type = en ? PROPOSAL_TYPES_EN[ballot.type] : PROPOSAL_TYPES[ballot.type]
  const issues = ballot.ethics.filter((e) => e.status !== "ok")

  return (
    <div className="space-y-6">
      {/* ── Ballot ── */}
      <Card className="border-2 border-primary/20 shadow-xl">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800/30">
              {tx("Redactado con IA", "Drafted with AI")}
            </Badge>
            <Badge variant="default" title={type.description}>{type.label}</Badge>
            {category && <Badge variant="secondary">{categoryLabel(category, locale)}</Badge>}
          </div>
          <CardTitle className="font-heading text-xl md:text-2xl leading-tight">{ballot.title}</CardTitle>
          {summary && <p className="text-sm text-muted-foreground leading-relaxed mt-2">{summary}</p>}
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Section icon={AlertTriangle} label={tx("Problema", "Problem")}>
              <p className="text-sm leading-relaxed">{ballot.problem}</p>
            </Section>
            <Section icon={Target} label={tx("Solución", "Solution")}>
              <p className="text-sm leading-relaxed">{ballot.solution}</p>
            </Section>
          </div>

          {ballot.affected.length > 0 && (
            <Section icon={Users} label={tx("A quién afecta", "Who it affects")}>
              <div className="flex flex-wrap gap-1.5">
                {ballot.affected.map((g) => (
                  <Badge key={g} variant="outline" className="text-xs font-normal">{g}</Badge>
                ))}
              </div>
            </Section>
          )}

          {ballot.benefits.length > 0 && (
            <Section icon={TrendingUp} label={tx("Beneficios", "Benefits")}>
              <ul className="space-y-3">
                {ballot.benefits.map((b, i) => (
                  <li key={i} className="rounded-lg border border-border bg-muted/30 p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{en ? BENEFIT_KINDS_EN[b.kind] : BENEFIT_KINDS[b.kind]}</span>
                        <p className="text-sm">{b.description}</p>
                      </div>
                      {b.estimate && (
                        <div className="text-right shrink-0">
                          <div className="font-heading font-bold text-lg leading-none">≈ {formatEstimate(b.estimate, en ? "en-US" : "es-ES")}</div>
                          <div className="text-[10px] text-muted-foreground mt-1">{tx("estimación", "estimate")} · {en ? CONFIDENCE_LABEL_EN[b.confidence] : CONFIDENCE_LABEL[b.confidence]}</div>
                        </div>
                      )}
                    </div>
                    {b.estimate?.basis && (
                      <p className="text-xs text-muted-foreground mt-2 border-t border-border pt-2">
                        <span className="font-medium">{tx("Supuestos:", "Assumptions:")}</span> {b.estimate.basis}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {ballot.costs && (
            <Section icon={Coins} label={tx("Coste estimado", "Estimated cost")}>
              <p className="text-sm text-muted-foreground leading-relaxed">{ballot.costs}</p>
            </Section>
          )}

          {ballot.votingQuestion && (
            <div className="rounded-lg border-2 border-orange-200 dark:border-orange-800/30 bg-orange-50/50 dark:bg-orange-900/10 p-4 flex items-start gap-3">
              <Vote className="h-5 w-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-heading font-semibold text-sm mb-1">{tx("Pregunta de votación", "Ballot question")}</h4>
                <p className="text-sm italic text-muted-foreground">&ldquo;{ballot.votingQuestion}&rdquo;</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Ethics ── */}
      <Card className={`border ${issues.some((e) => e.status === "conflicto") ? "border-red-300 dark:border-red-800/50" : issues.length ? "border-amber-300 dark:border-amber-800/50" : "border-primary/10"}`}>
        <CardHeader className="pb-2">
          <CardTitle className="font-heading text-lg flex items-center gap-2">
            {issues.length ? <ShieldAlert className="h-5 w-5 text-amber-500" /> : <ShieldCheck className="h-5 w-5 text-green-600" />}
            {tx("Revisión de conflictos", "Rights & conflicts review")}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {issues.length
              ? tx("Revisa los puntos marcados antes de enviarla a votación.", "Review the flagged points before sending it to a vote.")
              : tx("No se han detectado conflictos con los derechos fundamentales.", "No conflicts with fundamental rights detected.")}
          </p>
        </CardHeader>
        <CardContent>
          <ul className="grid sm:grid-cols-2 gap-2">
            {ballot.ethics.map((e) => {
              const style = ETHICS_STYLE[e.status]
              return (
                <li key={e.id} className="flex items-start gap-2 text-sm">
                  <style.icon className={`h-4 w-4 flex-shrink-0 mt-0.5 ${style.className}`} aria-label={en ? ETHICS_LABEL_EN[e.status] : style.label} />
                  <div>
                    <span>{en ? ETHICS_CHECKS_EN[e.id] : ETHICS_CHECKS[e.id]}</span>
                    {e.note && <p className="text-xs text-muted-foreground mt-0.5">{e.note}</p>}
                  </div>
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>

      {/* ── Legal changes ── */}
      <Card className="border border-primary/10">
        <CardHeader className="pb-2">
          <CardTitle className="font-heading text-lg flex items-center gap-2">
            <Gavel className="h-5 w-5 text-primary" />
            {tx("Cambios legales necesarios", "Required legal changes")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!ballot.requiresLegalChange ? (
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              {tx("No requiere cambiar la ley: puede aplicarse con los instrumentos actuales.", "No change in the law needed: it can be done with existing instruments.")}
            </p>
          ) : ballot.legalChanges.length === 0 ? (
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Scale className="h-4 w-4" />
              {tx("Requiere un cambio legal. Las normas concretas a modificar están pendientes de revisión experta.", "Requires a legal change. The specific rules to amend are pending expert review.")}
            </p>
          ) : (
            <ul className="space-y-4">
              {ballot.legalChanges.map((c, i) => (
                <li key={i} className="rounded-lg border border-border overflow-hidden">
                  <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-muted/40 border-b border-border">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{c.norm}</span>
                    {c.article && <span className="text-sm text-muted-foreground">· {c.article}</span>}
                    <Badge variant="outline" className="ml-auto text-[10px]">{en ? ACTION_LABEL_EN[c.action] : ACTION_LABEL[c.action]}</Badge>
                  </div>
                  <div className="font-mono text-xs leading-relaxed">
                    {c.currentText && (
                      <div className="px-3 py-2 bg-red-50 dark:bg-red-900/10 text-red-800 dark:text-red-300">
                        <span className="select-none mr-2">−</span>{c.currentText}
                      </div>
                    )}
                    {c.action !== "derogar" && (
                      <div className="px-3 py-2 bg-green-50 dark:bg-green-900/10 text-green-800 dark:text-green-300">
                        <span className="select-none mr-2">+</span>{c.proposedText}
                      </div>
                    )}
                  </div>
                  {c.rationale && <p className="px-3 py-2 text-xs text-muted-foreground border-t border-border">{c.rationale}</p>}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
