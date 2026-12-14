// Proposal quality evaluation engine
// Scores user input 0-100 and provides actionable feedback

export interface QualityCriterion {
  id: string
  label: string
  score: number
  maxScore: number
  passed: boolean
  tip: string | null
}

export interface QualityResult {
  score: number
  passed: boolean
  criteria: QualityCriterion[]
  summary: string
  level: "insufficient" | "low" | "acceptable" | "good" | "excellent"
}

export const QUALITY_THRESHOLD = 50

// Scoring patterns match both Spanish and English, so a proposal is judged on
// its content whichever language it is written in. Only the feedback text
// follows the visitor's locale.

type Lang = "es" | "en"
const MSG = {
  es: {
    generic: "La propuesta es demasiado genérica o no contiene información suficiente.",
    excellent: "Excelente. Tu propuesta es clara, específica y bien definida.",
    good: "Buena propuesta. Puedes mejorarla aún más con más detalle.",
    enough: "Suficiente para enviarla. Con más detalle, la IA generará una propuesta mejor.",
    needMore: "Necesita más detalle.",
    addContext: "Añade más contexto y especificidad para que la IA genere una propuesta útil.",
    lenShort: "Escribe al menos 2-3 frases describiendo qué quieres cambiar y por qué.",
    lenMore: "Añade más detalle: ¿cuál es el problema concreto? ¿a quién afecta?",
    specific: "Menciona datos concretos: ¿qué ley, sector, grupo de personas, cifra o lugar?",
    action: "Indica qué acción concreta propones: crear, prohibir, regular, limitar, ampliar...",
    problem: "Describe el problema: ¿qué falla, qué es injusto, qué no funciona?",
    impact: "Explica a quién afecta: trabajadores, familias, jóvenes, pensionistas...",
    structTitle: "Estructura tu idea en varias frases: problema, propuesta y a quién beneficia.",
    structNoTitle: "Añade un título descriptivo y estructura tu idea en frases completas.",
    labels: ["Extensión", "Especificidad", "Acción concreta", "Problema definido", "Impacto y afectados", "Estructura"],
  },
  en: {
    generic: "The proposal is too generic or doesn't contain enough information.",
    excellent: "Excellent. Your proposal is clear, specific and well defined.",
    good: "Good proposal. More detail would make it even better.",
    enough: "Good enough to submit. With more detail, the AI will draft a better proposal.",
    needMore: "Needs more detail.",
    addContext: "Add more context and specifics so the AI can draft a useful proposal.",
    lenShort: "Write at least 2-3 sentences describing what you want to change and why.",
    lenMore: "Add more detail: what exactly is the problem? Who does it affect?",
    specific: "Mention specifics: which law, sector, group of people, figure or place?",
    action: "Say what concrete action you propose: create, ban, regulate, limit, expand...",
    problem: "Describe the problem: what is failing, unfair or not working?",
    impact: "Explain who it affects: workers, families, young people, pensioners...",
    structTitle: "Structure your idea in a few sentences: problem, proposal and who benefits.",
    structNoTitle: "Add a descriptive title and write your idea in full sentences.",
    labels: ["Length", "Specificity", "Concrete action", "Defined problem", "Impact & who is affected", "Structure"],
  },
} as const

// Generic/spam patterns that auto-fail
const GENERIC_PATTERNS = [
  /^(test|prueba|hola|hello|asdf|qwer|xxx|aaa|bbb|123)\s*\.?$/i,
  /^.{0,10}$/,
  /^(mejorar(lo)?\s+(todo|cosas|esto)|arreglar(lo)?\s+todo|cambiar(lo)?\s+todo)\s*\.?$/i,
  /^(quiero que|hay que|se debería|habría que)\s+(mejorar|cambiar|arreglar)\s*(algo|todo|cosas|esto)?\s*\.?$/i,
  /^(más|menos)\s+\w+\s*\.?$/i,
  /^(sí|no|vale|ok|bueno|malo|bien|mal)\s*\.?$/i,
  /^(improve|fix|change)\s+(everything|things|this|it)\s*\.?$/i,
  /^(yes|no|good|bad|fine)\s*\.?$/i,
]

// Words that indicate specificity
const SPECIFIC_INDICATORS = [
  // Legal/institutional
  /\b(ley|artículo|constitución|decreto|norma|regulación|código|estatuto|reglamento|directiva|ordenanza)\b/i,
  // Numeric/quantitative
  /\b(\d+\s*(%|por\s*ciento|euros?|€|días?|meses?|años?|horas?|km|metros?|habitantes?))\b/i,
  // Groups/entities
  /\b(trabajador|emplead|empresar|autónom|jubilad|pensionist|estudiant|menor|joven|mayor|mujer|hombre|discapacid|migrant|refugiad|inquilin|propietari|funcionari|médic|enfermer|profesor|juez|abogad|policía|bombero)\w*/i,
  // Locations
  /\b(municipio|provincia|comunidad autónoma|madrid|barcelona|valencia|sevilla|bilbao|cataluña|andalucía|galicia|país vasco|rural|urbano|ciudad|pueblo|barrio)\b/i,
  // Sectors
  /\b(sanidad|educación|transporte|vivienda|energía|agricultura|industria|tecnología|justicia|medio ambiente|empleo|seguridad social|pensiones)\b/i,
  // Mechanisms
  /\b(impuesto|subvención|prestación|licencia|permiso|inspección|multa|sanción|bonificación|exención|deducción|tasa|cuota|presupuesto)\b/i,
  // English equivalents
  /\b(law|article|constitution|decree|regulation|code|statute|directive|bylaw|act)\b/i,
  /\b(\d+\s*(%|percent|euros?|€|days?|months?|years?|hours?|km|met(er|re)s?|residents|inhabitants))\b/i,
  /\b(worker|employee|employer|self-employed|retire|pensioner|student|minor|young|elderly|older|wom[ae]n|disab|migrant|refugee|tenant|renter|landlord|civil servant|doctor|nurse|teacher|judge|lawyer|police|firefighter)\w*/i,
  /\b(municipality|province|region|city|cities|town|village|neighbou?rhood|rural|urban)\b/i,
  /\b(healthcare|health|education|transport|housing|energy|agriculture|industry|technology|justice|environment|employment|social security|pensions)\b/i,
  /\b(tax|subsid\w*|benefit|licen[cs]e|permit|inspection|fine|penalt\w*|exemption|deduction|fee|budget)\b/i,
]

// Action verbs that show intent
const ACTION_VERBS = [
  /\b(crear|establecer|regular|prohibir|obligar|garantizar|limitar|ampliar|reducir|aumentar|reformar|derogar|modificar|introducir|implementar|exigir|proteger|financiar|subvencionar|descentralizar|digitalizar|fiscalizar|auditar|supervisar|sancionar)\b/i,
  /\b(create|establish|regulate|ban|prohibit|require|oblige|guarantee|limit|cap|expand|extend|reduce|increase|reform|repeal|amend|modify|introduce|implement|demand|protect|fund|finance|subsidi[sz]e|decentrali[sz]e|digiti[sz]e|audit|supervise|sanction|set)\b/i,
]

// Problem indicators
const PROBLEM_INDICATORS = [
  /\b(problema|falta|carencia|déficit|insuficien|desigualdad|injusticia|abuso|vulnera|precari|inacces|caro|costoso|lento|ineficien|obsolet|corrupt|opac|discrimin|exclusi|margina|saturad|colapsad|escas|brecha)\w*/i,
  /\bno\s+(hay|existe|funciona|se puede|se cumple|se garantiza|tienen|tenemos|se respeta)\b/i,
  /\b(demasiado|excesiv|insuficiente|inadecuad|injust|ilegal|inconstitucion)\w*/i,
  /\b(problem|lack|shortage|deficit|insufficien|inequalit|injustice|unfair|abuse|violat|precarious|unaffordable|inaccessible|expensive|costly|slow|inefficien|obsolete|corrupt|opaque|discriminat|exclu|marginali|overcrowd|overwhelm|scarc|gap)\w*/i,
  /\b(there (is|are) no|does ?n[o']t work|can ?n[o']t|too (slow|long|expensive|high)|excessive|inadequate|illegal|unconstitutional)\b/i,
]

// Consequence/impact indicators
const IMPACT_INDICATORS = [
  /\b(afecta|beneficia|perjudica|impacta|consecuencia|resultado|efecto|mejora|empeora)\w*/i,
  /\b(para que|con el fin de|con el objetivo|de modo que|de manera que|a fin de)\b/i,
  /\b(millones|miles|ciudadan|población|sociedad|familias|hogares|comunidad)\b/i,
  /\b(affect|benefit|harm|impact|consequence|result|effect|improve|worsen)\w*/i,
  /\b(so that|in order to|with the aim|so as to)\b/i,
  /\b(millions|thousands|citizens?|population|society|famil(y|ies)|households|community)\b/i,
]

export function evaluateProposalQuality(text: string, title?: string, lang: Lang = "es"): QualityResult {
  const m = MSG[lang] ?? MSG.es
  const combined = title ? `${title}. ${text}` : text
  const trimmed = combined.trim()
  const textOnly = text.trim()

  // Auto-fail for obviously generic/spam
  for (const pat of GENERIC_PATTERNS) {
    if (pat.test(textOnly)) {
      return {
        score: 5,
        passed: false,
        level: "insufficient",
        summary: m.generic,
        criteria: buildCriteria(trimmed, title, lang),
      }
    }
  }

  const criteria = buildCriteria(trimmed, title, lang)
  const score = Math.min(100, criteria.reduce((sum, c) => sum + c.score, 0))
  const passed = score >= QUALITY_THRESHOLD

  let level: QualityResult["level"]
  if (score < 30) level = "insufficient"
  else if (score < 50) level = "low"
  else if (score < 70) level = "acceptable"
  else if (score < 85) level = "good"
  else level = "excellent"

  const failedCriteria = criteria.filter((c) => !c.passed)
  let summary: string
  if (score >= 85) {
    summary = m.excellent
  } else if (score >= 70) {
    summary = m.good
  } else if (passed) {
    summary = m.enough
  } else if (failedCriteria.length > 0) {
    summary = `${m.needMore} ${failedCriteria[0].tip}`
  } else {
    summary = m.addContext
  }

  return { score, passed, criteria, summary, level }
}

function buildCriteria(text: string, title?: string, lang: Lang = "es"): QualityCriterion[] {
  const m = MSG[lang] ?? MSG.es
  const words = text.split(/\s+/).filter(Boolean)
  const wordCount = words.length
  const charCount = text.length

  // 1. Length (0-15)
  let lengthScore = 0
  let lengthTip: string | null = null
  if (charCount >= 200) lengthScore = 15
  else if (charCount >= 120) lengthScore = 12
  else if (charCount >= 80) lengthScore = 8
  else if (charCount >= 40) lengthScore = 4
  else lengthScore = 1

  if (lengthScore < 12) {
    lengthTip = charCount < 40
      ? m.lenShort
      : m.lenMore
  }

  // 2. Specificity (0-25)
  let specificityScore = 0
  let specificityMatches = 0
  for (const pat of SPECIFIC_INDICATORS) {
    if (pat.test(text)) specificityMatches++
  }
  if (specificityMatches >= 4) specificityScore = 25
  else if (specificityMatches >= 3) specificityScore = 20
  else if (specificityMatches >= 2) specificityScore = 15
  else if (specificityMatches >= 1) specificityScore = 8
  else specificityScore = 0

  let specificityTip: string | null = null
  if (specificityScore < 15) {
    specificityTip = m.specific
  }

  // 3. Actionability (0-15)
  let actionScore = 0
  for (const pat of ACTION_VERBS) {
    if (pat.test(text)) { actionScore = 15; break }
  }
  if (actionScore === 0 && wordCount > 5) actionScore = 3

  let actionTip: string | null = null
  if (actionScore < 15) {
    actionTip = m.action
  }

  // 4. Problem definition (0-15)
  let problemScore = 0
  for (const pat of PROBLEM_INDICATORS) {
    if (pat.test(text)) { problemScore = 15; break }
  }
  if (problemScore === 0 && wordCount > 8) problemScore = 3

  let problemTip: string | null = null
  if (problemScore < 15) {
    problemTip = m.problem
  }

  // 5. Impact / affected groups (0-15)
  let impactScore = 0
  for (const pat of IMPACT_INDICATORS) {
    if (pat.test(text)) { impactScore += 7; break }
  }
  // Check for mentions of who is affected
  if (/\b(trabajador|ciudadan|familia|joven|mayor|mujer|niñ|menor|estudiante|pensionist|autónom|inquilin|pacient|persona)\w*/i.test(text) ||
      /\b(worker|citizen|famil|young|elderly|older|wom[ae]n|child|minor|student|pensioner|self-employed|tenant|renter|patient|people|person)\w*/i.test(text)) {
    impactScore += 8
  }
  impactScore = Math.min(15, impactScore)

  let impactTip: string | null = null
  if (impactScore < 10) {
    impactTip = m.impact
  }

  // 6. Coherence / structure (0-15)
  let coherenceScore = 0
  const hasSentences = (text.match(/[.!?;:]/g) || []).length
  const hasTitle = (title?.trim().length || 0) > 5

  if (hasTitle) coherenceScore += 5
  if (hasSentences >= 3) coherenceScore += 5
  else if (hasSentences >= 1) coherenceScore += 3
  if (wordCount >= 20) coherenceScore += 5
  else if (wordCount >= 10) coherenceScore += 3
  coherenceScore = Math.min(15, coherenceScore)

  let coherenceTip: string | null = null
  if (coherenceScore < 10) {
    coherenceTip = hasTitle
      ? m.structTitle
      : m.structNoTitle
  }

  return [
    { id: "length", label: m.labels[0], score: lengthScore, maxScore: 15, passed: lengthScore >= 8, tip: lengthTip },
    { id: "specificity", label: m.labels[1], score: specificityScore, maxScore: 25, passed: specificityScore >= 15, tip: specificityTip },
    { id: "action", label: m.labels[2], score: actionScore, maxScore: 15, passed: actionScore >= 10, tip: actionTip },
    { id: "problem", label: m.labels[3], score: problemScore, maxScore: 15, passed: problemScore >= 10, tip: problemTip },
    { id: "impact", label: m.labels[4], score: impactScore, maxScore: 15, passed: impactScore >= 10, tip: impactTip },
    { id: "coherence", label: m.labels[5], score: coherenceScore, maxScore: 15, passed: coherenceScore >= 10, tip: coherenceTip },
  ]
}
