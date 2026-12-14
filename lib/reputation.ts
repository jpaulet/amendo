// ============================================================
// Reputation & Gamification System
// Similar to StackOverflow: actions earn XP, levels unlock privileges
// ============================================================

export interface ReputationAction {
  id: string
  label: string
  xp: number
  description: string
  /** Max times per day */
  dailyLimit?: number
}

export const REPUTATION_ACTIONS: Record<string, ReputationAction> = {
  // Creating content
  CREATE_IDEA:        { id: "CREATE_IDEA", label: "Crear una idea", xp: 5, description: "Publicar una nueva idea" },
  CREATE_COMMENT:     { id: "CREATE_COMMENT", label: "Comentar", xp: 2, description: "Escribir un comentario constructivo", dailyLimit: 20 },
  IDEA_PROMOTED:      { id: "IDEA_PROMOTED", label: "Idea promovida a borrador", xp: 25, description: "Tu idea alcanzó los requisitos para pasar a borrador" },
  BORRADOR_PROMOTED:  { id: "BORRADOR_PROMOTED", label: "Borrador promovido a propuesta", xp: 50, description: "Tu borrador se convirtió en propuesta" },
  PROPOSAL_APPROVED:  { id: "PROPOSAL_APPROVED", label: "Propuesta aprobada", xp: 200, description: "Tu propuesta fue aprobada en sesión" },

  // Receiving votes
  RECEIVE_UPVOTE:     { id: "RECEIVE_UPVOTE", label: "Recibir voto positivo", xp: 2, description: "Alguien votó positivamente tu contenido" },
  RECEIVE_DOWNVOTE:   { id: "RECEIVE_DOWNVOTE", label: "Recibir voto negativo", xp: -1, description: "Alguien votó negativamente tu contenido" },

  // Community actions
  VOTE:               { id: "VOTE", label: "Votar", xp: 1, description: "Votar en una propuesta", dailyLimit: 30 },
  ACCEPTED_EDIT:      { id: "ACCEPTED_EDIT", label: "Edición aceptada", xp: 10, description: "Tu sugerencia de edición fue aceptada por el autor" },
  FLAG_HELPFUL:       { id: "FLAG_HELPFUL", label: "Reporte útil", xp: 5, description: "Un reporte tuyo resultó en acción de moderación" },
  EXPERT_REVIEW:      { id: "EXPERT_REVIEW", label: "Revisión experta", xp: 30, description: "Realizar una revisión como experto verificado" },

  // Milestones
  DAILY_LOGIN:        { id: "DAILY_LOGIN", label: "Entrada diaria", xp: 1, description: "Iniciar sesión (una vez al día)" },
  FIRST_PROPOSAL:     { id: "FIRST_PROPOSAL", label: "Primera propuesta", xp: 10, description: "Crear tu primera idea (bonus)" },
  STREAK_7:           { id: "STREAK_7", label: "Racha de 7 días", xp: 15, description: "Participar 7 días seguidos" },
  STREAK_30:          { id: "STREAK_30", label: "Racha de 30 días", xp: 50, description: "Participar 30 días seguidos" },
}

// ---- Levels ----

export interface ReputationLevel {
  level: number
  name: string
  nameEn?: string
  minXP: number
  icon: string
  color: string
  privileges: string[]
  privilegesEn?: string[]
}

export const REPUTATION_LEVELS: ReputationLevel[] = [
  {
    level: 1, name: "Observador", nameEn: "Observer", privilegesEn: ["Read proposals", "Vote on ideas"], minXP: 0, icon: "eye", color: "text-gray-500",
    privileges: ["Leer propuestas", "Votar ideas"],
  },
  {
    level: 2, name: "Participante", nameEn: "Participant", privilegesEn: ["Comment on ideas and drafts", "Create ideas", "Report content"], minXP: 50, icon: "hand", color: "text-blue-500",
    privileges: ["Comentar en ideas y borradores", "Crear ideas", "Reportar contenido"],
  },
  {
    level: 3, name: "Contribuidor", nameEn: "Contributor", privilegesEn: ["Suggest edits to drafts", "Vote on proposals", "Create drafts directly"], minXP: 200, icon: "pen-line", color: "text-indigo-500",
    privileges: ["Sugerir ediciones a borradores", "Votar en propuestas", "Crear borradores directamente"],
  },
  {
    level: 4, name: "Editor", nameEn: "Editor", privilegesEn: ["Edit others' drafts (with approval)", "Vote to promote proposals", "Access advanced statistics"], minXP: 500, icon: "file-edit", color: "text-purple-500",
    privileges: ["Editar borradores ajenos (con aprobación)", "Votar para promover propuestas", "Acceder a estadísticas avanzadas"],
  },
  {
    level: 5, name: "Revisor", nameEn: "Reviewer", privilegesEn: ["Join the review queue", "Moderate comments", "Mark content as reviewed"], minXP: 1000, icon: "shield-check", color: "text-amber-500",
    privileges: ["Participar en cola de revisión", "Moderar comentarios", "Marcar contenido como revisado"],
  },
  {
    level: 6, name: "Curador", nameEn: "Curator", privilegesEn: ["Close/reopen duplicate ideas", "Edit any draft", "Priority access to expert sessions"], minXP: 2500, icon: "crown", color: "text-orange-500",
    privileges: ["Cerrar/reabrir ideas duplicadas", "Editar cualquier borrador", "Acceso prioritario a sesiones de expertos"],
  },
  {
    level: 7, name: "Legislador Ciudadano", nameEn: "Citizen Legislator", privilegesEn: ["Create proposals directly (skipping idea)", "Trust vote in reviews", "API data access"], minXP: 5000, icon: "landmark", color: "text-emerald-500",
    privileges: ["Crear propuestas directamente (sin pasar por idea)", "Voto de confianza en revisiones", "Acceso a API de datos"],
  },
  {
    level: 8, name: "Arquitecto Democrático", nameEn: "Democratic Architect", privilegesEn: ["Moderate proposals", "Nominate experts", "Full access to governance tools"], minXP: 10000, icon: "gem", color: "text-rose-500",
    privileges: ["Moderar propuestas", "Nominar expertos", "Acceso completo a herramientas de gobernanza"],
  },
]

export function getLevelForXP(xp: number): ReputationLevel {
  let current = REPUTATION_LEVELS[0]
  for (const level of REPUTATION_LEVELS) {
    if (xp >= level.minXP) current = level
    else break
  }
  return current
}

export function getXPToNextLevel(xp: number): { current: ReputationLevel; next: ReputationLevel | null; progress: number; remaining: number } {
  const current = getLevelForXP(xp)
  const nextIdx = REPUTATION_LEVELS.indexOf(current) + 1
  const next = nextIdx < REPUTATION_LEVELS.length ? REPUTATION_LEVELS[nextIdx] : null

  if (!next) return { current, next: null, progress: 100, remaining: 0 }

  const range = next.minXP - current.minXP
  const progress = Math.min(100, ((xp - current.minXP) / range) * 100)
  const remaining = next.minXP - xp

  return { current, next, progress, remaining }
}

// ---- Privilege checks ----

export function canCreateIdea(xp: number): boolean {
  return getLevelForXP(xp).level >= 2
}

export function canComment(xp: number): boolean {
  return getLevelForXP(xp).level >= 2
}

export function canSuggestEdits(xp: number): boolean {
  return getLevelForXP(xp).level >= 3
}

export function canVoteOnProposals(xp: number): boolean {
  return getLevelForXP(xp).level >= 3
}

export function canCreateBorradorDirectly(xp: number): boolean {
  return getLevelForXP(xp).level >= 3
}

export function canEditOthers(xp: number): boolean {
  return getLevelForXP(xp).level >= 4
}

export function canModerateComments(xp: number): boolean {
  return getLevelForXP(xp).level >= 5
}

export function canCreateProposalDirectly(xp: number): boolean {
  return getLevelForXP(xp).level >= 7
}

// ---- Badges ----

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  rarity: "common" | "rare" | "epic" | "legendary"
  color: string
}

export const BADGES: Badge[] = [
  { id: "first_idea", name: "Primera Chispa", description: "Crea tu primera idea", icon: "lightbulb", rarity: "common", color: "text-blue-500" },
  { id: "first_vote", name: "Voz Ciudadana", description: "Emite tu primer voto", icon: "vote", rarity: "common", color: "text-green-500" },
  { id: "commentator", name: "Debatiente", description: "Escribe 10 comentarios", icon: "message-circle", rarity: "common", color: "text-indigo-500" },
  { id: "popular_idea", name: "Idea Popular", description: "Una idea tuya alcanza 50 votos", icon: "trending-up", rarity: "rare", color: "text-amber-500" },
  { id: "editor", name: "Editor Colaborativo", description: "5 ediciones aceptadas", icon: "pen-line", rarity: "rare", color: "text-purple-500" },
  { id: "promoter", name: "Promotor", description: "Tu idea pasa a borrador", icon: "arrow-up-circle", rarity: "rare", color: "text-orange-500" },
  { id: "legislator", name: "Legislador Ciudadano", description: "Tu propuesta es aprobada", icon: "landmark", rarity: "epic", color: "text-emerald-500" },
  { id: "streak_30", name: "Constancia", description: "Participa 30 días seguidos", icon: "flame", rarity: "epic", color: "text-red-500" },
  { id: "expert", name: "Voz Experta", description: "Verificado como experto en un área", icon: "award", rarity: "epic", color: "text-cyan-500" },
  { id: "architect", name: "Arquitecto Democrático", description: "Alcanza nivel 8", icon: "gem", rarity: "legendary", color: "text-rose-500" },
  { id: "session_mvp", name: "MVP de Sesión", description: "Mayor contribución en una sesión", icon: "trophy", rarity: "legendary", color: "text-yellow-500" },
]

export const RARITY_COLORS = {
  common: "border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/30",
  rare: "border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/20",
  epic: "border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-900/20",
  legendary: "border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-900/20",
}
