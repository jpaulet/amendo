// ============================================================
// Proposal ballot — the "votación" format every proposal is rewritten into
// before it reaches a vote: Problema / Solución / A quién afecta /
// Beneficios, plus an ethics check, the legal changes it would need and a
// proposal type. Shared by the AI prompt, the API route and the UI.
// ============================================================

// ─── Proposal types ─────────────────────────────────────────────────

export const PROPOSAL_TYPES = {
  cambio_legal: {
    label: "Cambio legal",
    description: "Modifica, añade o deroga una norma (ley, decreto, ordenanza).",
  },
  iniciativa: {
    label: "Iniciativa",
    description: "Programa o acción concreta de la administración que no exige cambiar la ley.",
  },
  estrategia: {
    label: "Estrategia",
    description: "Plan o política pública a medio/largo plazo con objetivos y prioridades.",
  },
  mejora_servicio: {
    label: "Mejora de servicio",
    description: "Cambio en cómo se presta un servicio público: procesos, plazos, atención.",
  },
  presupuestaria: {
    label: "Presupuestaria",
    description: "Reasigna, crea o recorta una partida de gasto o ingreso público.",
  },
} as const

export type ProposalType = keyof typeof PROPOSAL_TYPES

// ─── Benefits ───────────────────────────────────────────────────────

export const BENEFIT_KINDS = {
  ahorro: "Ahorro económico",
  tiempo: "Ahorro de tiempo",
  servicio: "Mejor servicio público",
  proceso: "Mejora de proceso",
  social: "Impacto social",
  ambiental: "Impacto ambiental",
} as const

export type BenefitKind = keyof typeof BENEFIT_KINDS
export type Confidence = "alta" | "media" | "baja"

export interface BenefitEstimate {
  /** Central estimate. Always an estimate, never an official figure. */
  value: number
  /** "€", "horas", "días", "personas", "%"… */
  unit: string
  /** "al año", "por expediente"… */
  period?: string
  /** The assumptions the number rests on — required, or the number is dropped. */
  basis: string
}

export interface Benefit {
  kind: BenefitKind
  description: string
  estimate?: BenefitEstimate
  confidence: Confidence
}

// ─── Ethics check ───────────────────────────────────────────────────

/** Fixed list so every proposal is checked against the same things. */
export const ETHICS_CHECKS = {
  racismo: "Racismo o xenofobia",
  sexismo: "Sexismo o discriminación de género",
  lgtbifobia: "Homofobia o LGTBIfobia",
  discriminacion: "Otras discriminaciones (religión, discapacidad, edad, origen)",
  violencia: "Violencia o incitación al odio",
  derechos_fundamentales: "Recorte de derechos fundamentales",
} as const

export type EthicsCheckId = keyof typeof ETHICS_CHECKS
export type EthicsStatus = "ok" | "riesgo" | "conflicto"

export interface EthicsCheck {
  id: EthicsCheckId
  status: EthicsStatus
  note?: string
}

/** Maps moderation flag categories onto the fixed ethics checks. */
const FLAG_TO_CHECK: Record<string, EthicsCheckId> = {
  RACISM: "racismo",
  SEXISM: "sexismo",
  LGBTQ_DISCRIMINATION: "lgtbifobia",
  RELIGIOUS_PERSECUTION: "discriminacion",
  DISABILITY_DISCRIMINATION: "discriminacion",
  AGE_DISCRIMINATION: "discriminacion",
  GENOCIDE_INCITEMENT: "violencia",
  TORTURE: "violencia",
  CHILD_EXPLOITATION: "violencia",
  FASCISM: "derechos_fundamentales",
  SLAVERY: "derechos_fundamentales",
}

// ─── Legal changes ──────────────────────────────────────────────────

export type LegalChangeAction = "modificar" | "añadir" | "derogar" | "nueva_norma"

export interface LegalChange {
  /** "Ley 1/2000, de Enjuiciamiento Civil" */
  norm: string
  /** "Art. 440" — optional when the whole norm is new */
  article?: string
  action: LegalChangeAction
  /** Summary of what the norm says today */
  currentText?: string
  /** What it would say / do after the change */
  proposedText: string
  rationale: string
}

// ─── The ballot ─────────────────────────────────────────────────────

export interface ProposalBallot {
  type: ProposalType
  /** Clear, neutral title for the ballot */
  title: string
  problem: string
  solution: string
  affected: string[]
  benefits: Benefit[]
  /** Estimated cost, if any — the counterweight to the benefits */
  costs?: string
  votingQuestion: string
  ethics: EthicsCheck[]
  requiresLegalChange: boolean
  legalChanges: LegalChange[]
}

// ─── Normalization ──────────────────────────────────────────────────
// AI output is untrusted: fields can be missing, mistyped or invented.
// Everything goes through here before it reaches the UI.

const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "")

const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback

function normalizeEstimate(raw: unknown): BenefitEstimate | undefined {
  if (!raw || typeof raw !== "object") return undefined
  const r = raw as Record<string, unknown>
  const value = typeof r.value === "number" ? r.value : Number(r.value)
  const unit = str(r.unit)
  const basis = str(r.basis)
  // A number without its assumptions reads as a fact. Drop it.
  if (!Number.isFinite(value) || !unit || !basis) return undefined
  return { value, unit, basis, ...(str(r.period) && { period: str(r.period) }) }
}

function normalizeBenefit(raw: unknown): Benefit | null {
  if (!raw || typeof raw !== "object") return null
  const r = raw as Record<string, unknown>
  const description = str(r.description)
  if (!description) return null
  const estimate = normalizeEstimate(r.estimate)
  return {
    kind: pick(r.kind, Object.keys(BENEFIT_KINDS) as BenefitKind[], "social"),
    description,
    ...(estimate && { estimate }),
    confidence: pick(r.confidence, ["alta", "media", "baja"] as const, "baja"),
  }
}

function normalizeLegalChange(raw: unknown): LegalChange | null {
  if (!raw || typeof raw !== "object") return null
  const r = raw as Record<string, unknown>
  const norm = str(r.norm)
  const proposedText = str(r.proposedText)
  if (!norm || !proposedText) return null
  return {
    norm,
    ...(str(r.article) && { article: str(r.article) }),
    action: pick(r.action, ["modificar", "añadir", "derogar", "nueva_norma"] as const, "modificar"),
    ...(str(r.currentText) && { currentText: str(r.currentText) }),
    proposedText,
    rationale: str(r.rationale),
  }
}

const STATUS_RANK: Record<EthicsStatus, number> = { ok: 0, riesgo: 1, conflicto: 2 }

/**
 * Always returns one entry per ETHICS_CHECKS id. Moderation flags can only
 * make a check stricter — the AI cannot clear something the pre-screen caught.
 */
export function normalizeEthics(
  raw: unknown,
  flags: { category: string; severity: string; reason: string }[] = [],
): EthicsCheck[] {
  const byId = new Map<EthicsCheckId, EthicsCheck>()
  for (const id of Object.keys(ETHICS_CHECKS) as EthicsCheckId[]) byId.set(id, { id, status: "ok" })

  const raise = (id: EthicsCheckId, status: EthicsStatus, note?: string) => {
    const cur = byId.get(id)!
    if (STATUS_RANK[status] > STATUS_RANK[cur.status]) byId.set(id, { id, status, ...(note && { note }) })
    else if (status === cur.status && note && !cur.note) cur.note = note
  }

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== "object") continue
      const r = item as Record<string, unknown>
      const id = r.id as EthicsCheckId
      if (!(id in ETHICS_CHECKS)) continue
      raise(id, pick(r.status, ["ok", "riesgo", "conflicto"] as const, "ok"), str(r.note) || undefined)
    }
  }

  for (const f of flags) {
    const id = FLAG_TO_CHECK[f.category]
    if (!id) continue
    raise(id, f.severity === "CRITICAL" || f.severity === "HIGH" ? "conflicto" : "riesgo", f.reason)
  }

  return [...byId.values()]
}

/** Returns null when the raw value has no usable problem/solution. */
export function normalizeBallot(
  raw: unknown,
  flags: { category: string; severity: string; reason: string }[] = [],
): ProposalBallot | null {
  if (!raw || typeof raw !== "object") return null
  const r = raw as Record<string, unknown>
  const problem = str(r.problem)
  const solution = str(r.solution)
  if (!problem || !solution) return null

  const legalChanges = Array.isArray(r.legalChanges)
    ? r.legalChanges.map(normalizeLegalChange).filter((c): c is LegalChange => c !== null)
    : []
  const type = pick(r.type, Object.keys(PROPOSAL_TYPES) as ProposalType[], "iniciativa")

  return {
    type,
    title: str(r.title),
    problem,
    solution,
    affected: Array.isArray(r.affected) ? r.affected.map(str).filter(Boolean) : [],
    benefits: Array.isArray(r.benefits)
      ? r.benefits.map(normalizeBenefit).filter((b): b is Benefit => b !== null)
      : [],
    ...(str(r.costs) && { costs: str(r.costs) }),
    votingQuestion: str(r.votingQuestion),
    ethics: normalizeEthics(r.ethics, flags),
    // A legal-change proposal needs the law changed even if the AI forgot to say so.
    requiresLegalChange: r.requiresLegalChange === true || type === "cambio_legal" || legalChanges.length > 0,
    legalChanges,
  }
}

// ─── Fallback without an AI provider ────────────────────────────────

/**
 * Builds a ballot from the citizen's own text when no AI provider is
 * configured. It only restructures what was written — it never invents
 * figures, so benefits carry no estimate.
 */
export function heuristicBallot(
  idea: string,
  flags: { category: string; severity: string; reason: string }[] = [],
): ProposalBallot {
  const text = idea.trim().replace(/\s+/g, " ")
  // Section headers as the homepage examples write them: "Problema: …
  // Propuesta: … Beneficia a …" (the last one with or without a colon).
  const HEADER = String.raw`(?:Problema\s*:|(?:Propuesta|Soluci[oó]n)\s*:|(?:Beneficia|Afecta)\s+a\b\s*:?)`
  const section = (label: string) => {
    const m = text.match(new RegExp(String.raw`${label}\s*(.+?)(?=\s*${HEADER}|$)`, "i"))
    return m?.[1]?.trim() || ""
  }

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  const problem = cap(section(String.raw`Problema\s*:`) || text)
  const solution = cap(section(String.raw`(?:Propuesta|Soluci[oó]n)\s*:`) || text)
  const affectedRaw = section(String.raw`(?:Beneficia|Afecta)\s+a\b\s*:?`)
  const affected = affectedRaw
    ? affectedRaw.replace(/\.$/, "").split(/,\s*|\s+y\s+/).map((s) => s.trim()).filter(Boolean)
    : []

  const isLegal = /\b(ley|por ley|artículo|decreto|norma|regular|prohibir|derogar|legal)\b/i.test(text)
  const isBudget = /\b(presupuesto|financiación|partida|subvención|impuesto)\b/i.test(text)
  const isService = /\b(espera|plazo|atención|trámite|servicio)\b/i.test(text)
  const type: ProposalType = isLegal ? "cambio_legal" : isBudget ? "presupuestaria" : isService ? "mejora_servicio" : "iniciativa"

  const firstSentence = (s: string) => s.split(/(?<=\.)\s/)[0].replace(/\.$/, "")
  const sol = firstSentence(solution)

  return {
    type,
    title: sol.length > 90 ? `${sol.slice(0, 87)}…` : sol,
    problem,
    solution,
    affected,
    benefits: [{
      kind: isService ? "servicio" : "social",
      description: "Beneficio pendiente de cuantificar: el servicio de IA no está disponible y no se generan estimaciones sin él.",
      confidence: "baja",
    }],
    votingQuestion: `¿Apoyas esta propuesta: ${sol.charAt(0).toLowerCase()}${sol.slice(1)}?`,
    ethics: normalizeEthics([], flags),
    requiresLegalChange: type === "cambio_legal",
    legalChanges: [],
  }
}

/** "1200000" + "€" → "1,2 M €" ; "35000" + "horas" → "35.000 horas" */
export function formatEstimate(e: BenefitEstimate, locale: "es-ES" | "en-US" = "es-ES"): string {
  const abs = Math.abs(e.value)
  let n: string
  if (e.unit === "€" && abs >= 1_000_000) n = `${(e.value / 1_000_000).toLocaleString(locale, { maximumFractionDigits: 1 })} M`
  else if (e.unit === "€" && abs >= 10_000) n = `${(e.value / 1_000).toLocaleString(locale, { maximumFractionDigits: 0 })} k`
  else n = e.value.toLocaleString(locale, { maximumFractionDigits: 1 })
  return `${n} ${e.unit}${e.period ? ` ${e.period}` : ""}`
}
