// ============================================================
// Proposal Lifecycle System
// Idea → Borrador → Propuesta → Aprobada
// ============================================================

// ---- Stage definitions ----

export type ProposalStage = "idea" | "borrador" | "propuesta" | "aprobada"

export interface StageConfig {
  id: ProposalStage
  label: string
  labelEn: string
  description: string
  descriptionEn: string
  color: string
  bgColor: string
  borderColor: string
  icon: string // lucide icon name
  /** Minimum upvotes to advance */
  minUpvotes: number
  /** Minimum approval % to advance (upvotes / totalVotes * 100) */
  minApproval: number
  /** Minimum days in stage before eligible to advance */
  minDaysInStage: number
  /** Minimum unique commenters */
  minCommenters: number
  /** Required quality score (0-100) — evaluated by AI */
  minQualityScore: number
  /** What the user needs to provide at this stage */
  requiredFields: string[]
}

export const STAGES: Record<ProposalStage, StageConfig> = {
  idea: {
    id: "idea",
    label: "Idea",
    labelEn: "Idea",
    description: "Una idea inicial que la comunidad evalúa. Breve, directa, identifica un problema.",
    descriptionEn: "An initial idea the community assesses. Short, direct, names a problem.",
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
    borderColor: "border-blue-200 dark:border-blue-800/30",
    icon: "lightbulb",
    minUpvotes: 10,
    minApproval: 55,
    minDaysInStage: 3,
    minCommenters: 3,
    minQualityScore: 50,
    requiredFields: ["title", "description"],
  },
  borrador: {
    id: "borrador",
    label: "Borrador",
    labelEn: "Draft",
    description: "La idea se enriquece con análisis de IA, contexto legal y aportaciones de la comunidad.",
    descriptionEn: "The idea is enriched with AI analysis, legal context and community contributions.",
    color: "text-amber-700 dark:text-amber-400",
    bgColor: "bg-amber-50 dark:bg-amber-900/20",
    borderColor: "border-amber-200 dark:border-amber-800/30",
    icon: "file-edit",
    minUpvotes: 50,
    minApproval: 60,
    minDaysInStage: 7,
    minCommenters: 10,
    minQualityScore: 65,
    requiredFields: ["title", "description", "legalContext", "objectives"],
  },
  propuesta: {
    id: "propuesta",
    label: "Propuesta",
    labelEn: "Proposal",
    description: "Propuesta estructurada con texto legal, impacto económico y plan de implementación.",
    descriptionEn: "A structured proposal with legal text, economic impact and an implementation plan.",
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-50 dark:bg-purple-900/20",
    borderColor: "border-purple-200 dark:border-purple-800/30",
    icon: "file-text",
    minUpvotes: 200,
    minApproval: 65,
    minDaysInStage: 14,
    minCommenters: 25,
    minQualityScore: 75,
    requiredFields: ["title", "description", "legalText", "impactAnalysis", "implementationPlan"],
  },
  aprobada: {
    id: "aprobada",
    label: "Aprobada",
    labelEn: "Approved",
    description: "Revisada por expertos, validada por la comunidad. Lista para incorporar a la sesión legislativa.",
    descriptionEn: "Reviewed by experts, validated by the community. Ready for the legislative session.",
    color: "text-emerald-700 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
    borderColor: "border-emerald-200 dark:border-emerald-800/30",
    icon: "check-circle-2",
    minUpvotes: 500,
    minApproval: 70,
    minDaysInStage: 0,
    minCommenters: 50,
    minQualityScore: 85,
    requiredFields: ["title", "description", "legalText", "impactAnalysis", "implementationPlan", "expertReview"],
  },
}

export const STAGE_ORDER: ProposalStage[] = ["idea", "borrador", "propuesta", "aprobada"]

export function getNextStage(current: ProposalStage): ProposalStage | null {
  const idx = STAGE_ORDER.indexOf(current)
  return idx < STAGE_ORDER.length - 1 ? STAGE_ORDER[idx + 1] : null
}

export function getStageIndex(stage: ProposalStage): number {
  return STAGE_ORDER.indexOf(stage)
}

// ---- Advancement check ----

export interface AdvancementCheck {
  canAdvance: boolean
  criteria: {
    id: string
    label: string
    labelEn: string
    required: number | string
    current: number | string
    passed: boolean
  }[]
}

export function checkAdvancement(
  stage: ProposalStage,
  upvotes: number,
  downvotes: number,
  daysInStage: number,
  uniqueCommenters: number,
  qualityScore: number,
): AdvancementCheck {
  const config = STAGES[stage]
  const totalVotes = upvotes + downvotes
  const approval = totalVotes > 0 ? (upvotes / totalVotes) * 100 : 0

  const criteria = [
    {
      id: "upvotes",
      label: "Votos positivos",
      labelEn: "Upvotes",
      required: config.minUpvotes,
      current: upvotes,
      passed: upvotes >= config.minUpvotes,
    },
    {
      id: "approval",
      label: "Aprobación",
      labelEn: "Approval",
      required: `${config.minApproval}%`,
      current: `${approval.toFixed(0)}%`,
      passed: approval >= config.minApproval,
    },
    {
      id: "days",
      label: "Días en fase",
      labelEn: "Days in stage",
      required: config.minDaysInStage,
      current: daysInStage,
      passed: daysInStage >= config.minDaysInStage,
    },
    {
      id: "commenters",
      label: "Participantes",
      labelEn: "Participants",
      required: config.minCommenters,
      current: uniqueCommenters,
      passed: uniqueCommenters >= config.minCommenters,
    },
    {
      id: "quality",
      label: "Calidad (IA)",
      labelEn: "Quality (AI)",
      required: config.minQualityScore,
      current: qualityScore,
      passed: qualityScore >= config.minQualityScore,
    },
  ]

  return {
    canAdvance: criteria.every((c) => c.passed),
    criteria,
  }
}

// ---- Session system ----

export interface LegislativeSession {
  id: string
  name: string
  /** e.g. "2026-T1" */
  code: string
  startDate: string
  endDate: string
  status: "active" | "voting" | "closed" | "upcoming"
  /** Proposals incorporated into this session */
  proposalIds: string[]
  /** Total votes cast across all proposals in final vote */
  totalVotes: number
}

/**
 * Sessions are 4 months each, 3 per year:
 * T1: Jan-Apr, T2: May-Aug, T3: Sep-Dec
 */
export function getCurrentSession(): LegislativeSession {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  let trimester: number
  let startMonth: number
  let endMonth: number

  if (month <= 4) { trimester = 1; startMonth = 1; endMonth = 4 }
  else if (month <= 8) { trimester = 2; startMonth = 5; endMonth = 8 }
  else { trimester = 3; startMonth = 9; endMonth = 12 }

  const startDate = `${year}-${String(startMonth).padStart(2, "0")}-01`
  const endDate = `${year}-${String(endMonth).padStart(2, "0")}-${endMonth === 4 || endMonth === 8 ? "31" : "31"}`

  // Last 2 weeks of session = voting period
  const daysLeft = Math.ceil((new Date(endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  const status = daysLeft <= 14 ? "voting" : "active"

  return {
    id: `${year}-T${trimester}`,
    name: `Sesión ${trimester}/${year}`,
    code: `${year}-T${trimester}`,
    startDate,
    endDate,
    status,
    proposalIds: [],
    totalVotes: 0,
  }
}

export function getSessionTimeLeft(): { days: number; label: string; phase: "contribution" | "voting" | "closed" } {
  const session = getCurrentSession()
  const now = new Date()
  const end = new Date(session.endDate)
  const days = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))

  if (days <= 0) return { days: 0, label: "Sesión cerrada", phase: "closed" }
  if (days <= 14) return { days, label: `${days} días para votación final`, phase: "voting" }
  return { days, label: `${days} días restantes`, phase: "contribution" }
}

// ---- Git metaphor ----

export interface GitBranch {
  name: string
  label: string
  description: string
  proposalCount: number
  status: "current" | "merged" | "open"
}

export function getGitBranches(sessions: LegislativeSession[]): GitBranch[] {
  const current = getCurrentSession()
  return [
    {
      name: "main",
      label: "main — Legislación vigente",
      description: "Estado actual del ordenamiento jurídico español. Solo se incorporan propuestas aprobadas tras votación en sesión.",
      proposalCount: 0,
      status: "current",
    },
    {
      name: `session/${current.code}`,
      label: `session/${current.code} — ${current.name}`,
      description: `Propuestas en curso de la sesión actual. Se fusionarán con main al cierre de sesión.`,
      proposalCount: current.proposalIds.length,
      status: "open",
    },
    ...sessions
      .filter((s) => s.status === "closed")
      .slice(0, 3)
      .map((s) => ({
        name: `session/${s.code}`,
        label: `session/${s.code} — ${s.name}`,
        description: `Sesión cerrada. ${s.proposalIds.length} propuestas incorporadas.`,
        proposalCount: s.proposalIds.length,
        status: "merged" as const,
      })),
  ]
}
