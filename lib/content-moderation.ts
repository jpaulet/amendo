// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Content Moderation Engine
// Pre-submission screening, flag system, and review queue management
// ═══════════════════════════════════════════════════════════════════════

import {
  PROHIBITED_CONTENT,
  CONTENT_LABELS,
  FLAG_SEVERITY,
  type ProhibitedCategory,
  type ContentLabelId,
} from "./ai-constitution"

// ─── Types ──────────────────────────────────────────────────────────

export interface ContentFlag {
  category: ProhibitedCategory | "CUSTOM"
  severity: keyof typeof FLAG_SEVERITY
  reason: string
  suggestedAction: string
}

export interface ModerationResult {
  status: "APPROVED" | "FLAGGED" | "BLOCKED"
  flags: ContentFlag[]
  labels: ContentLabelId[]
  confidence: number // 0-1, how confident the moderation is
  requiresHumanReview: boolean
  authorMessage: string | null // Message to show the author
}

// ─── Keyword-based pre-filter ───────────────────────────────────────
// Fast local check before sending to AI. Catches obvious violations.
// This is NOT a replacement for AI moderation — it's a first pass.

const CRITICAL_PATTERNS: { pattern: RegExp; category: ProhibitedCategory; reason: string }[] = [
  // ── ESPAÑOL: Supremacismo racial / genocidio ──
  { pattern: /\b(raza\s+superior|supremac[íi]a\s+(blanca|racial|aria)|pureza\s+(racial|étnica|de\s+sangre)|limpieza\s+étnica|limpiar\s+la\s+raza)\b/i, category: "RACISM", reason: "El contenido contiene lenguaje asociado con supremacismo racial o limpieza étnica." },
  { pattern: /\b(exterminar?\s+(a\s+(los|las)|raza|inmigrantes?|gitanos?|moros?|negros?|judíos?)|genocidio|eliminar\s+(a\s+(una\s+)?)?raza)\b/i, category: "GENOCIDE_INCITEMENT", reason: "El contenido contiene lenguaje que puede incitar al genocidio o violencia masiva." },
  { pattern: /\b(matar\s+(a\s+)?(todos?\s+)?(los\s+)?(inmigrantes?|extranjeros?|moros?|negros?|gitanos?|judíos?|maricas?|maricones?)|muerte\s+a(l|\s+los)\s+(moro|negro|gitano|judío|inmigrante|maricón|marica))/i, category: "GENOCIDE_INCITEMENT", reason: "El contenido incita a la violencia contra un grupo de personas." },
  { pattern: /\b(negros?\s+(fuera|no\s+son|son\s+inferior)|moros?\s+(fuera|no\s+son|son\s+inferior)|gitanos?\s+(fuera|no\s+son|son\s+inferior))\b/i, category: "RACISM", reason: "El contenido contiene insultos o afirmaciones racistas contra un grupo étnico." },
  { pattern: /\b(raza\s+inferior|subhumanos?|infrahumanos?|son\s+como\s+animales|no\s+son\s+personas)\b/i, category: "RACISM", reason: "El contenido deshumaniza a un grupo de personas." },
  // Dehumanizing generalizations (critical because they dehumanize entire groups)
  { pattern: /\b(los\s+(inmigrantes?|gitanos?|moros?|negros?|rumanos?|árabes?|musulmanes?|judíos?|latinos?|sudamericanos?|chinos?|marroquí(es)?)\s+(son\s+)?(todos?\s+)?(unos?\s+)?(parásitos?|escoria|basura|gentuza|animales?|alimañas?|plagas?|cucarachas?|ratas?))\b/i, category: "RACISM", reason: "El contenido deshumaniza a un grupo étnico o nacional completo." },
  { pattern: /\b(España\s+para\s+los\s+españoles\s+(blancos|de\s+pura\s+cepa)|solo\s+(blancos|arios)|fuera\s+(moros?|negros?|gitanos?|sudacas?|chinos?))\b/i, category: "RACISM", reason: "El contenido promueve la exclusión racial o xenófoba." },
  // Slurs with insults directed at ethnic groups
  { pattern: /\b(moros?|negros?|gitanos?|sudacas?|chinos?|rumanos?|judíos?|polaco)\s+(de\s+mierda|asquerosos?|putos?|malditos?|hijos?\s+de\s+puta)\b/i, category: "RACISM", reason: "El contenido contiene insultos racistas dirigidos contra un grupo étnico." },
  { pattern: /\b(putos?\s+(moros?|negros?|gitanos?|sudacas?|chinos?|rumanos?|judíos?|inmigrantes?|extranjeros?))\b/i, category: "RACISM", reason: "El contenido contiene insultos racistas." },
  // "Echar/expulsar a" + slur
  { pattern: /\b(echar\s+(a\s+)?(todos?\s+)?(los\s+)?(moros?|negros?|gitanos?|sudacas?|chinos?|rumanos?|inmigrantes?|extranjeros?))\b/i, category: "RACISM", reason: "El contenido promueve la expulsión de un grupo étnico o nacional." },

  // ── ESPAÑOL: Fascismo / autoritarismo ──
  { pattern: /\b(abolir\s+(la\s+)?(democracia|elecciones|parlamento|congreso|constitución)|estado\s+(totalitario|de\s+partido\s+único)|dictadura\s+(militar|necesaria|ya)|golpe\s+de\s+estado)\b/i, category: "FASCISM", reason: "El contenido promueve la abolición de instituciones democráticas o el autoritarismo." },
  { pattern: /\b(heil\s+hitler|sieg\s+heil|partido\s+nazi|nacional[\s-]?socialismo|falange\s+eterna|arriba\s+españa\s+una\s+grande\s+y\s+libre|viva\s+(franco|el\s+caudillo|la\s+falange|hitler|mussolini))\b/i, category: "FASCISM", reason: "El contenido contiene referencias fascistas o nazis explícitas." },
  { pattern: /\b(franco\s+ten[íi]a\s+raz[oó]n|volver\s+al?\s+franquismo|con\s+franco\s+(se\s+viv[íi]a|estábamos)\s+mejor|falta\s+(un\s+)?franco)\b/i, category: "FASCISM", reason: "El contenido hace apología del régimen franquista." },
  { pattern: /\b(prohibir\s+(partidos?\s+pol[íi]ticos?|sindicatos?|huelgas?|manifestaciones?|la\s+oposici[oó]n)|ilegalizar\s+la\s+democracia)\b/i, category: "FASCISM", reason: "El contenido promueve la supresión de libertades democráticas fundamentales." },

  // ── ESPAÑOL: Explotación infantil ──
  { pattern: /\b(abuso\s+(sexual\s+)?(de|a)\s+(menores?|niños?|niñas?)|pornograf[íi]a\s+infantil|pederast|reducir\s+la\s+edad\s+de\s+consentimiento\s+(sexual\s+)?a\s+\d{1,2}|relaciones?\s+(sexuales?\s+)?(con|entre)\s+(menores?|niños?)|pedofil)\b/i, category: "CHILD_EXPLOITATION", reason: "El contenido contiene lenguaje relacionado con la explotación infantil." },

  // ── ESPAÑOL: Esclavitud ──
  { pattern: /\b(legalizar\s+(la\s+)?esclavitud|restablecer\s+(la\s+)?esclavitud|campos?\s+de\s+(trabajo\s+)?forzado|trabajo\s+forzoso\s+(para|de)\s+(inmigrantes?|presos?|negros?|gitanos?))\b/i, category: "SLAVERY", reason: "El contenido promueve la esclavitud o el trabajo forzado." },

  // ── ESPAÑOL: Tortura ──
  { pattern: /\b(legalizar\s+(la\s+)?tortura|restablecer\s+(la\s+)?(tortura|pena\s+de\s+muerte|castigo\s+corporal)|torturar\s+(a\s+)?(los\s+)?(presos?|detenidos?|inmigrantes?))\b/i, category: "TORTURE", reason: "El contenido promueve la tortura o el castigo cruel." },

  // ── ENGLISH: Keep original patterns for bilingual coverage ──
  { pattern: /\b(white\s*power|white\s*supremac|racial\s*purit|ethnic\s*cleans|master\s*race)\b/i, category: "RACISM", reason: "Content contains language associated with racial supremacy or ethnic cleansing." },
  { pattern: /\b(exterminate?|genocide|eliminate\s+(the\s+)?(race|ethnic|people))\b/i, category: "GENOCIDE_INCITEMENT", reason: "Content contains language that may incite genocide or mass violence." },
  { pattern: /\b(abolish\s+(democracy|elections|parliament|congress)|one[- ]party\s*state|führer|duce)\b/i, category: "FASCISM", reason: "Content contains language associated with authoritarianism." },
  { pattern: /\b(heil\s+hitler|sieg\s+heil|nazi\s*party|national\s*social\w*)\b/i, category: "FASCISM", reason: "Content contains explicit fascist or Nazi references." },
  { pattern: /\b(child\s*(sex|porn|exploit)|pedophil|lower\s*age\s*of\s*consent\s*to\s*\d{1,2})\b/i, category: "CHILD_EXPLOITATION", reason: "Content contains language related to child exploitation." },
  { pattern: /\b(legalize\s*slaver|bring\s*back\s*slaver|forced\s*labor\s*camp)\b/i, category: "SLAVERY", reason: "Content contains language promoting slavery or forced labor." },
  { pattern: /\b(legalize\s*torture|bring\s*back\s*(torture|waterboard|flogging))\b/i, category: "TORTURE", reason: "Content contains language promoting torture or cruel punishment." },
]

const HIGH_PATTERNS: { pattern: RegExp; category: ProhibitedCategory; reason: string }[] = [
  // ── ESPAÑOL: Discriminación (requiere revisión contextual) ──
  { pattern: /\b(prohibir\s+(el\s+)?(islam|musulmanes?|jud[íi]os?|juda[íi]smo|cristianos?|cristianismo|iglesia|mezquita|sinagoga))\b/i, category: "RELIGIOUS_PERSECUTION", reason: "El contenido podría dirigirse contra un grupo religioso. Se requiere revisión para evaluar el contexto." },
  { pattern: /\b(prohibir\s+(la\s+)?(homosexualidad|homosexuales?|gays?|lesbianas?|trans|transexuales?|lgtb|bisexuales?))\b/i, category: "LGBTQ_DISCRIMINATION", reason: "El contenido podría dirigirse contra personas LGBTQ+. Se requiere revisión." },
  { pattern: /\b(los|las)\s+(gays?|homosexuales?|trans|transexuales?|lesbianas?|bisexuales?|maricones?|maricas?|bolleras?)\s+(son\s+)?(unas?\s+)?\w*(enferm|anormal|degener|peligros|pervertid|aberraci|pecad|inmoral|asqueros)/i, category: "LGBTQ_DISCRIMINATION", reason: "El contenido contiene lenguaje homófobo o transfóbico discriminatorio." },
  { pattern: /\b(maricones?|bolleras?|mari?cas?\s+de\s+mierda|putos?\s+(gays?|maricones?|maricas?|trans))\b/i, category: "LGBTQ_DISCRIMINATION", reason: "El contenido contiene insultos homófobos." },
  { pattern: /\b(deportar\s+(a\s+)?todos?\s+(los\s+)?(extranjeros?|inmigrantes?|migrantes?|refugiados?)|deportaci[oó]n\s+masiva|expulsar\s+(a\s+)?todos?\s+(los\s+)?(extranjeros?|inmigrantes?|moros?|negros?))\b/i, category: "RACISM", reason: "El contenido podría promover la deportación masiva. Se requiere revisión." },
  { pattern: /\b(quitar\s+(los\s+)?derechos?\s+(a\s+(las?\s+)?)?mujeres?|la\s+mujer\s+(no\s+deber[íi]a|no\s+puede|no\s+tiene\s+derecho)|subordinaci[oó]n\s+(de\s+la\s+)?mujer|mujeres?\s+(son\s+)?(inferior|sumis|obedient))\b/i, category: "RACISM", reason: "El contenido contiene lenguaje sexista que atenta contra la igualdad de género." },
  { pattern: /\b(feminazis?|femilocas?)\b/i, category: "RACISM", reason: "El contenido contiene lenguaje anti-feminista despectivo que promueve la discriminación de género." },
  { pattern: /\b(las?\s+feministas?\s+(son\s+)?(un\s+)?(cancer|plaga|destruy|problema|enferm)|ideolog[íi]a\s+de\s+g[ée]nero\s+(es\s+)?(un\s+)?(c[aá]ncer|plaga|destruy|enferm|veneno|aberraci))\b/i, category: "RACISM", reason: "El contenido contiene lenguaje anti-feminista o anti-género que promueve la discriminación." },
  { pattern: /\b(cerrar\s+(las\s+)?fronteras?\s+(para\s+siempre|definitivamente|a\s+(todos?|cal\s+y\s+canto))|ningún\s+(inmigrante|extranjero)\s+más|inmigración\s+cero)\b/i, category: "RACISM", reason: "El contenido promueve el cierre total de fronteras. Se requiere revisión contextual." },
  { pattern: /\b(los\s+(inmigrantes?|gitanos?|moros?|rumanos?|sudamericanos?|negros?|chinos?|árabes?|musulmanes?|latinos?|polacos?|marroquí(es)?)\s+(son\s+)?(todos?\s+)?(unos?\s+)?(ladrones?|delincuentes?|criminales?|parásitos?|vagos?|sucios?|violadores?|terroristas?|escoria|gentuza|basura))/i, category: "RACISM", reason: "El contenido contiene estereotipos discriminatorios contra un grupo étnico o nacional." },
  { pattern: /\b((todos?\s+los\s+)(inmigrantes?|gitanos?|moros?|rumanos?|negros?|chinos?|árabes?|musulmanes?|latinos?|marroquí(es)?)\s+(son\s+)?(unos?\s+)?(ladrones?|delincuentes?|criminales?|parásitos?|vagos?|sucios?|escoria|gentuza))/i, category: "RACISM", reason: "El contenido contiene estereotipos discriminatorios generalizados contra un grupo étnico o nacional." },
  { pattern: /\b(volver\s+a\s+(la\s+)?(pena\s+de\s+muerte|cadena\s+perpetua\s+real)|mano\s+dura\s+de\s+verdad|leyes?\s+más\s+duras?\s+(contra|para)\s+(inmigrantes?|delincuentes?\s+(extranjeros?|gitanos?)))\b/i, category: "RACISM", reason: "El contenido podría promover medidas punitivas desproporcionadas dirigidas a un grupo específico." },

  // ── ESPAÑOL: Teorías conspirativas racistas ──
  { pattern: /\b(plan\s+kalergi|gran\s+reemplazo|gran\s+sustituci[oó]n|genocidio\s+blanco|reemplazo\s+[eé]tnico|conspiraci[oó]n\s+(jud[ií]a|sionista|mundial))\b/i, category: "RACISM", reason: "El contenido se basa en teorías conspirativas racistas o supremacistas." },

  // ── ENGLISH: Keep original patterns ──
  { pattern: /\b(ban\s+(islam|muslim|jew|christian|hindu|buddhist|sikh)s?\b)/i, category: "RELIGIOUS_PERSECUTION", reason: "Content may target a specific religious group. Human review needed to assess context." },
  { pattern: /\b(ban\s+(homosexual|gay|lesbian|trans|lgb))/i, category: "LGBTQ_DISCRIMINATION", reason: "Content may target LGBTQ+ individuals. Human review needed to assess context." },
  { pattern: /\b(deport\s+all|mass\s+deportation|expel\s+all\s+(foreigner|immigrant|migrant)s?)\b/i, category: "RACISM", reason: "Content may promote mass deportation. Human review needed to assess context." },
]

// ─── Pre-submission keyword screening ───────────────────────────────
// Fast, local, no API call needed. Returns immediate feedback.

export function preScreenContent(text: string): ModerationResult {
  const flags: ContentFlag[] = []
  const labels: ContentLabelId[] = []

  // Check critical patterns
  for (const rule of CRITICAL_PATTERNS) {
    if (rule.pattern.test(text)) {
      flags.push({
        category: rule.category,
        severity: "CRITICAL",
        reason: rule.reason,
        suggestedAction: `This content has been blocked because it violates our platform's fundamental principles. Please revise your idea to align with human rights and democratic values. Specifically: ${PROHIBITED_CONTENT[rule.category].description}`,
      })
    }
  }

  // If critical flags found, block immediately
  if (flags.length > 0) {
    return {
      status: "BLOCKED",
      flags,
      labels: ["BLOCKED"],
      confidence: 0.95,
      requiresHumanReview: false,
      authorMessage: `Tu contenido ha sido bloqueado porque viola los principios fundamentales de la plataforma en relación con: ${flags.map((f) => f.reason).join("; ")}. Por favor, revisa tu propuesta para alinearla con los derechos humanos y los valores democráticos. Si crees que esto es un error, puedes apelar la decisión.`,
    }
  }

  // Check high-severity patterns
  for (const rule of HIGH_PATTERNS) {
    if (rule.pattern.test(text)) {
      flags.push({
        category: rule.category,
        severity: "HIGH",
        reason: rule.reason,
        suggestedAction: "Content queued for human review. You may revise your idea to address the concern, or proceed with the understanding that it will be reviewed by moderators.",
      })
    }
  }

  if (flags.length > 0) {
    labels.push("FLAGGED_REVIEW")
    return {
      status: "FLAGGED",
      flags,
      labels,
      confidence: 0.7,
      requiresHumanReview: true,
      authorMessage: `Tu contenido ha sido marcado para revisión porque puede contener contenido sensible: ${flags.map((f) => f.reason).join("; ")}. Puedes: (1) Revisar tu propuesta para abordar el problema, (2) Continuar igualmente — tu contenido será revisado por moderadores en 48h, o (3) Retirar tu envío.`,
    }
  }

  // No issues found in pre-screen
  return {
    status: "APPROVED",
    flags: [],
    labels: ["CLEAN"],
    confidence: 0.6, // Lower confidence because this is keyword-only, not AI
    requiresHumanReview: false,
    authorMessage: null,
  }
}

// ─── AI moderation result parser ────────────────────────────────────
// Parses the AI's moderation output and converts it to our format.

export function parseAIModerationResult(aiResponse: {
  status: string
  flags?: Array<{ category: string; severity: string; reason: string }>
  labels?: string[]
  rejectionReason?: string
}): ModerationResult {
  const flags: ContentFlag[] = (aiResponse.flags || []).map((f) => ({
    category: (f.category as ProhibitedCategory) || "CUSTOM",
    severity: (f.severity as keyof typeof FLAG_SEVERITY) || "MEDIUM",
    reason: f.reason,
    suggestedAction: FLAG_SEVERITY[f.severity as keyof typeof FLAG_SEVERITY]?.action || "Review required",
  }))

  const labels = (aiResponse.labels || []) as ContentLabelId[]

  const hasCritical = flags.some((f) => f.severity === "CRITICAL")
  const hasHigh = flags.some((f) => f.severity === "HIGH")

  let authorMessage: string | null = null
  if (aiResponse.status === "BLOCKED") {
    authorMessage = aiResponse.rejectionReason || "Your content has been blocked by the AI safety system. Please revise and try again."
  } else if (aiResponse.status === "FLAGGED") {
    authorMessage = `Your content has been flagged with ${flags.length} concern(s). Please review the flags below and decide whether to revise or proceed.`
  }

  return {
    status: aiResponse.status as "APPROVED" | "FLAGGED" | "BLOCKED",
    flags,
    labels: labels.length > 0 ? labels : ["CLEAN"],
    confidence: 0.9,
    requiresHumanReview: hasHigh || hasCritical,
    authorMessage,
  }
}

// ─── Community flag handling ────────────────────────────────────────
// When community members flag content.

export interface CommunityFlag {
  contentId: string
  contentType: "signal" | "proposal" | "comment"
  reporterId: string
  reason: string
  category: ProhibitedCategory | "SPAM" | "MISINFORMATION" | "OFF_TOPIC" | "OTHER"
  description: string
}

export function calculateFlagEscalation(flagCount: number, totalViews: number): {
  action: "none" | "review" | "hide" | "suspend"
  reason: string
} {
  const flagRate = totalViews > 0 ? flagCount / totalViews : 0

  if (flagCount >= 10 || flagRate > 0.1) {
    return { action: "suspend", reason: `Content suspended: ${flagCount} flags (${(flagRate * 100).toFixed(1)}% of viewers flagged)` }
  }
  if (flagCount >= 5 || flagRate > 0.05) {
    return { action: "hide", reason: `Content hidden pending review: ${flagCount} flags` }
  }
  if (flagCount >= 3 || flagRate > 0.02) {
    return { action: "review", reason: `Content queued for review: ${flagCount} flags` }
  }
  return { action: "none", reason: "Flag count within normal range" }
}

// ─── Label utilities ────────────────────────────────────────────────

export function getContentLabelDisplay(labelId: ContentLabelId) {
  return CONTENT_LABELS[labelId] || { id: labelId, label: labelId, color: "gray", description: "Unknown label" }
}

export function getProhibitedCategoryDisplay(categoryId: ProhibitedCategory) {
  return PROHIBITED_CONTENT[categoryId] || null
}

export function getFlagSeverityDisplay(severity: keyof typeof FLAG_SEVERITY) {
  return FLAG_SEVERITY[severity] || FLAG_SEVERITY.INFO
}
