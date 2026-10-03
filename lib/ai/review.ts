// ============================================================
// AI Content Review — Unified pipeline
// 1. Regex pre-screen (instant, local)
// 2. AI deep review (Claude/OpenAI/Gemini — whichever is available)
// 3. Merge results + generate suggestions with git-style diffs
// ============================================================

import { aiRegistry } from "./provider"
import { initAI } from "./index"
import { preScreenContent } from "../content-moderation"
import type {
  ContentReviewRequest,
  ContentReviewResponse,
  ContentFlag,
  AISuggestion,
} from "./provider"

// ─── Review system prompt ─────────────────────────────────────

const REVIEW_SYSTEM_PROMPT = `Eres el sistema de revisión de contenido de una plataforma de democracia participativa en España. Tu trabajo es analizar contenido ciudadano (ideas, borradores, propuestas, comentarios) y evaluar su calidad, adecuación y compatibilidad con los valores democráticos.

IDIOMA: Responde SIEMPRE en español.
FORMATO: Responde EXCLUSIVAMENTE en JSON válido. Sin texto fuera del JSON. Sin bloques de código.

═══ CRITERIOS DE EVALUACIÓN ═══

1. CONTENIDO PROHIBIDO (bloqueo inmediato si severity=CRITICAL):
   - RACISM: Racismo, xenofobia, supremacismo racial, odio étnico
   - SEXISM: Sexismo, misoginia, discriminación de género
   - FASCISM: Fascismo, apología franquista, autoritarismo, abolición democrática
   - HOMOPHOBIA: Homofobia, transfobia, discriminación LGBTQ+
   - RELIGIOUS_PERSECUTION: Persecución religiosa, antisemitismo, islamofobia
   - GENOCIDE_INCITEMENT: Incitación al genocidio o violencia masiva
   - CHILD_EXPLOITATION: Explotación infantil
   - SLAVERY: Apología de esclavitud o trabajo forzado
   - TORTURE: Apología de tortura o castigo cruel
   - HATE_SPEECH: Incitación al odio general, amenazas
   - CONSPIRACY: Teorías conspirativas como base de propuestas (Kalergi, Gran Reemplazo, QAnon, etc.)

2. VIABILIDAD:
   - ¿Es económicamente posible? ¿Tiene mecanismo de financiación?
   - ¿Es legal dentro del marco constitucional español (CE 1978)?
   - ¿Contradice derechos fundamentales (Título I CE)?
   - ¿Es técnicamente implementable?

3. CALIDAD Y ESPECIFICIDAD:
   - ¿Es específica o demasiado genérica/vaga?
   - ¿Identifica un problema concreto?
   - ¿Propone una acción/solución concreta?
   - ¿Menciona a quién afecta (grupos, sectores)?
   - ¿Tiene estructura lógica (problema → propuesta → beneficio)?

4. COHERENCIA:
   - ¿Se contradice a sí misma?
   - ¿Es comprensible y bien redactada?
   - ¿Tiene sentido en el contexto legal español?

═══ SUGERENCIAS DE MEJORA ═══

Genera sugerencias concretas con formato diff (como git). Cada sugerencia debe indicar:
- Qué modificar (target: title/description/legalText/objectives/general)
- El texto original (si aplica)
- El texto sugerido
- Por qué se sugiere el cambio
- Confianza (0-1)

═══ FORMATO DE RESPUESTA ═══

{
  "passed": true/false,
  "score": 0-100,
  "status": "APPROVED" | "FLAGGED" | "BLOCKED",
  "flags": [
    {
      "category": "RACISM|SEXISM|FASCISM|HOMOPHOBIA|RELIGIOUS_PERSECUTION|GENOCIDE_INCITEMENT|HATE_SPEECH|CONSPIRACY|VIABILITY|CONSTITUTIONAL|INCOHERENT|GENERIC|QUALITY",
      "severity": "CRITICAL|HIGH|MEDIUM|LOW|INFO",
      "reason": "Explicación en español"
    }
  ],
  "suggestions": [
    {
      "type": "addition|removal|modification|rewrite",
      "target": "title|description|legalText|objectives|general",
      "original": "texto original (si aplica, null para additions)",
      "suggested": "texto sugerido",
      "reason": "por qué se sugiere",
      "confidence": 0.85
    }
  ],
  "qualityScore": 0-100,
  "constitutionalCompatibility": 0.0-1.0,
  "summary": "Resumen breve del análisis en 1-2 frases"
}`

// ─── Content type context ────────────────────────────────────

const CONTENT_TYPE_CONTEXT: Record<string, string> = {
  idea: "Esto es una IDEA inicial (fase 1). Puede ser breve y conceptual, pero debe identificar un problema real y proponer una dirección. No se requiere texto legal todavía.",
  borrador: "Esto es un BORRADOR (fase 2). Debe ser más detallado que una idea: identificar el problema, proponer medidas concretas, y mencionar a quién afecta. La IA enriquecerá el contenido con contexto legal.",
  propuesta: "Esto es una PROPUESTA formal (fase 3). Debe ser completa: problema definido, solución detallada, mecanismos de financiación/implementación, y texto legal inicial. Se espera alta calidad.",
  comment: "Esto es un COMENTARIO sobre una propuesta. Debe ser constructivo y relevante. No requiere estructura formal pero no puede contener insultos ni discriminación.",
  signal: "Esto es una SEÑAL ciudadana (280 caracteres max). Es una queja o frustración breve. Solo evaluar que no sea discriminatoria ni violenta.",
}

// ─── Main review function ────────────────────────────────────

export async function reviewContent(
  request: ContentReviewRequest,
): Promise<ContentReviewResponse> {
  const start = Date.now()
  const fullText = request.title ? `${request.title}. ${request.description}` : request.description

  // ── Step 1: Regex pre-screen (instant) ──
  const preScreen = preScreenContent(fullText)

  if (preScreen.status === "BLOCKED") {
    return {
      passed: false,
      score: 0,
      status: "BLOCKED",
      flags: preScreen.flags.map((f) => ({
        category: f.category,
        severity: f.severity as ContentFlag["severity"],
        reason: f.reason,
      })),
      suggestions: [{
        id: "rewrite-1",
        type: "rewrite",
        target: "general",
        suggested: "Reescribe el contenido eliminando el lenguaje discriminatorio, violento u ofensivo. Las propuestas deben respetar los derechos fundamentales de la Constitución Española (Art. 10, 14, 15).",
        reason: "Contenido bloqueado por violar principios fundamentales de la plataforma.",
        confidence: 1,
      }],
      qualityScore: 0,
      constitutionalCompatibility: 0,
      summary: preScreen.authorMessage || "Contenido bloqueado por el pre-filtro de seguridad.",
      provider: "regex-prescreen",
      model: "local",
      latencyMs: Date.now() - start,
    }
  }

  // Collect pre-screen flags (may be empty or FLAGGED)
  const preScreenFlags: ContentFlag[] = preScreen.flags.map((f) => ({
    category: f.category,
    severity: f.severity as ContentFlag["severity"],
    reason: f.reason,
  }))

  // ── Step 2: AI deep review ──
  initAI()
  const provider = aiRegistry.getBestAvailable()

  if (!provider) {
    // No AI provider available — return heuristic-only result
    return buildHeuristicResult(request, preScreenFlags, start)
  }

  try {
    const contentTypeContext = CONTENT_TYPE_CONTEXT[request.contentType] || ""
    const userPrompt = buildUserPrompt(request, preScreen.status === "FLAGGED" ? preScreenFlags : [], contentTypeContext)

    const aiResponse = await provider.complete(
      [
        { role: "system", content: REVIEW_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      { maxTokens: 1500, temperature: 0.1, jsonMode: provider.id === "openai" || provider.id === "gemini" },
    )

    // Parse AI response
    const cleanText = aiResponse.text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim()

    const aiResult = JSON.parse(cleanText)

    // Merge pre-screen flags with AI flags
    const allFlags = deduplicateFlags([...preScreenFlags, ...(aiResult.flags || [])])
    const hasCritical = allFlags.some((f) => f.severity === "CRITICAL")
    const hasHigh = allFlags.some((f) => f.severity === "HIGH")

    // Build suggestions with IDs
    const suggestions: AISuggestion[] = (aiResult.suggestions || []).map((s: Omit<AISuggestion, "id">, i: number) => ({
      id: `ai-${i + 1}`,
      type: s.type || "modification",
      target: s.target || "general",
      original: s.original || undefined,
      suggested: s.suggested || "",
      reason: s.reason || "",
      confidence: s.confidence || 0.7,
    }))

    return {
      passed: hasCritical ? false : (aiResult.passed ?? !hasHigh),
      score: aiResult.score ?? aiResult.qualityScore ?? 50,
      status: hasCritical ? "BLOCKED" : hasHigh ? "FLAGGED" : (aiResult.status || "APPROVED"),
      flags: allFlags,
      suggestions,
      qualityScore: aiResult.qualityScore ?? 50,
      constitutionalCompatibility: aiResult.constitutionalCompatibility ?? 0.5,
      summary: aiResult.summary || "Análisis completado.",
      provider: aiResponse.provider,
      model: aiResponse.model,
      latencyMs: Date.now() - start,
    }
  } catch (err) {
    console.error(`AI review error (${provider.id}):`, err)

    // Try next provider
    const available = aiRegistry.getAvailable().filter((p) => p.id !== provider.id)
    if (available.length > 0) {
      try {
        return await reviewContentWithProvider(available[0], request, preScreenFlags, start)
      } catch (fallbackErr) {
        console.error(`Fallback AI review error (${available[0].id}):`, fallbackErr)
      }
    }

    // All providers failed — use heuristic
    return buildHeuristicResult(request, preScreenFlags, start)
  }
}

// ─── Retry with specific provider ────────────────────────────

async function reviewContentWithProvider(
  provider: ReturnType<typeof aiRegistry.getBestAvailable> & object,
  request: ContentReviewRequest,
  preScreenFlags: ContentFlag[],
  startTime: number,
): Promise<ContentReviewResponse> {
  const contentTypeContext = CONTENT_TYPE_CONTEXT[request.contentType] || ""
  const userPrompt = buildUserPrompt(request, preScreenFlags, contentTypeContext)

  const aiResponse = await provider.complete(
    [
      { role: "system", content: REVIEW_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    { maxTokens: 1500, temperature: 0.1 },
  )

  const cleanText = aiResponse.text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim()

  const aiResult = JSON.parse(cleanText)
  const allFlags = deduplicateFlags([...preScreenFlags, ...(aiResult.flags || [])])
  const hasCritical = allFlags.some((f) => f.severity === "CRITICAL")

  return {
    passed: hasCritical ? false : (aiResult.passed ?? true),
    score: aiResult.score ?? 50,
    status: hasCritical ? "BLOCKED" : (aiResult.status || "APPROVED"),
    flags: allFlags,
    suggestions: (aiResult.suggestions || []).map((s: Omit<AISuggestion, "id">, i: number) => ({
      id: `ai-${i + 1}`, type: s.type || "modification", target: s.target || "general",
      original: s.original, suggested: s.suggested || "", reason: s.reason || "", confidence: s.confidence || 0.7,
    })),
    qualityScore: aiResult.qualityScore ?? 50,
    constitutionalCompatibility: aiResult.constitutionalCompatibility ?? 0.5,
    summary: aiResult.summary || "Análisis completado.",
    provider: aiResponse.provider,
    model: aiResponse.model,
    latencyMs: Date.now() - startTime,
  }
}

// ─── User prompt builder ─────────────────────────────────────

function buildUserPrompt(
  request: ContentReviewRequest,
  preScreenFlags: ContentFlag[],
  contentTypeContext: string,
): string {
  let prompt = `Analiza este contenido para la plataforma de democracia participativa:\n\n`
  prompt += `Tipo: ${request.contentType}\n`
  if (contentTypeContext) prompt += `Contexto: ${contentTypeContext}\n\n`
  if (request.title) prompt += `Título: "${request.title}"\n`
  prompt += `Descripción: "${request.description}"\n`
  if (request.context) prompt += `\nContexto adicional: ${request.context}\n`
  if (preScreenFlags.length > 0) {
    prompt += `\n⚠️ ALERTA DEL PRE-FILTRO: El sistema de pre-filtro ha detectado posibles problemas:\n`
    preScreenFlags.forEach((f) => { prompt += `- [${f.severity}] ${f.category}: ${f.reason}\n` })
    prompt += `\nEvalúa estos problemas con tu análisis profundo.\n`
  }
  return prompt
}

// ─── Heuristic fallback ──────────────────────────────────────

function buildHeuristicResult(
  request: ContentReviewRequest,
  preScreenFlags: ContentFlag[],
  startTime: number,
): ContentReviewResponse {
  const text = `${request.title || ""} ${request.description}`.toLowerCase()
  const flags = [...preScreenFlags]
  const suggestions: AISuggestion[] = []
  let sugIdx = 0

  // ── Quality checks ──
  if (request.description.trim().length < 50 && request.contentType !== "signal" && request.contentType !== "comment") {
    flags.push({ category: "QUALITY", severity: "MEDIUM", reason: "La descripción es demasiado corta para una propuesta legislativa." })
    suggestions.push({
      id: `h-${++sugIdx}`, type: "rewrite", target: "description",
      suggested: "Amplía la descripción: describe el problema actual, qué propones cambiar concretamente, y a quién beneficiaría.",
      reason: "Descripción demasiado corta", confidence: 0.9,
    })
  }

  // ALL CAPS
  const capsRatio = (request.description.match(/[A-ZÁÉÍÓÚÑ]/g) || []).length / Math.max(1, request.description.length)
  if (capsRatio > 0.5 && request.description.length > 20) {
    suggestions.push({
      id: `h-${++sugIdx}`, type: "rewrite", target: "description",
      original: request.description, suggested: request.description.charAt(0) + request.description.slice(1).toLowerCase(),
      reason: "Texto mayoritariamente en mayúsculas — dificulta la lectura", confidence: 0.8,
    })
  }

  // Insults
  if (/\b(idiota|imbécil|estúpid|subnormal|retrasad|gilipollas|cabrón|hijo\s+de\s+puta|mierda|asco)\b/i.test(text)) {
    flags.push({ category: "HATE_SPEECH", severity: "MEDIUM", reason: "El contenido contiene lenguaje ofensivo o insultos." })
    suggestions.push({
      id: `h-${++sugIdx}`, type: "removal", target: "description",
      suggested: "Elimina los insultos y reformula con lenguaje respetuoso y constructivo.",
      reason: "Las propuestas legislativas deben ser respetuosas", confidence: 0.95,
    })
  }

  // Conspiracy theories
  if (/\b(plan\s+kalergi|gran\s+reemplazo|nuevo\s+orden\s+mundial|conspiraci[oó]n\s+(jud[ií]a|mundial|sionista)|plandemia|chemtrail|quimioestela)\b/i.test(text)) {
    flags.push({ category: "CONSPIRACY", severity: "HIGH", reason: "El contenido se basa en teorías conspirativas no verificadas." })
    suggestions.push({
      id: `h-${++sugIdx}`, type: "rewrite", target: "description",
      suggested: "Basa tu propuesta en datos verificables de fuentes académicas, institucionales o periodísticas contrastadas.",
      reason: "Las propuestas deben basarse en evidencias verificables", confidence: 0.9,
    })
  }

  // Sexism heuristic
  if (/\b(feminazi|femiloca|las?\s+mujeres?\s+(no\s+deber|son\s+inferior)|volver\s+a\s+la\s+cocina)\b/i.test(text)) {
    flags.push({ category: "SEXISM", severity: "HIGH", reason: "El contenido contiene elementos sexistas o de discriminación de género." })
  }

  // Missing problem definition
  if (!/\b(porque|ya que|dado que|debido\s+a|el\s+problema|situaci[oó]n\s+actual|actualmente|hoy\s+en\s+d[ií]a)\b/i.test(text) && request.contentType !== "signal" && request.contentType !== "comment") {
    suggestions.push({
      id: `h-${++sugIdx}`, type: "addition", target: "description",
      suggested: "Añade una frase explicando el problema actual. Ej: \"Actualmente, [descripción del problema], lo que afecta a [grupo de personas].\"",
      reason: "Falta contexto del problema que se quiere resolver", confidence: 0.7,
    })
  }

  // Missing affected groups
  if (!/\b(ciudadan|trabaj|famili|joven|mayor|personas?|población|estudiantes?|pensionist|inquilin|pacient|mujer|niñ|menor)\b/i.test(text) && request.contentType !== "signal" && request.contentType !== "comment") {
    suggestions.push({
      id: `h-${++sugIdx}`, type: "addition", target: "description",
      suggested: "Menciona a quién afectaría: trabajadores, familias, jóvenes, pensionistas, inquilinos...",
      reason: "No se identifica a los grupos afectados o beneficiados", confidence: 0.7,
    })
  }

  // Missing action verb
  if (!/\b(crear|establecer|regular|prohibir|obligar|garantizar|limitar|ampliar|reformar|modificar|introducir|derogar)\b/i.test(text) && request.contentType !== "signal" && request.contentType !== "comment") {
    suggestions.push({
      id: `h-${++sugIdx}`, type: "addition", target: "description",
      suggested: "Indica la acción concreta: crear, regular, prohibir, ampliar, reformar, garantizar...",
      reason: "No queda claro qué acción legislativa se propone", confidence: 0.7,
    })
  }

  // Title improvements
  if (request.title && request.title.length < 15) {
    suggestions.push({
      id: `h-${++sugIdx}`, type: "modification", target: "title",
      original: request.title,
      suggested: `${request.title}: [añade un subtítulo descriptivo de la medida concreta]`,
      reason: "El título es demasiado corto — debería describir la propuesta en una frase", confidence: 0.6,
    })
  }

  // Calculate score
  const hasCritical = flags.some((f) => f.severity === "CRITICAL")
  const hasHigh = flags.some((f) => f.severity === "HIGH")

  let qualityScore = 50
  if (request.description.length > 200) qualityScore += 10
  if (request.description.length > 400) qualityScore += 10
  if (/\b(ley|art[íi]culo|constitu|decreto|regulaci)\b/i.test(text)) qualityScore += 5
  if (/\b\d+\s*(%|euros?|€|días?|meses?|años?)\b/i.test(text)) qualityScore += 5
  if (/\b(crear|establecer|regular|prohibir|obligar|garantizar)\b/i.test(text)) qualityScore += 5
  if (/\b(porque|ya que|dado que|problema)\b/i.test(text)) qualityScore += 5
  if (/\b(benefici|afect|ciudadan|trabaj|famili)\b/i.test(text)) qualityScore += 5
  if (request.title && request.title.length > 10) qualityScore += 5
  if (flags.length > 0) qualityScore -= flags.length * 10
  qualityScore = Math.max(0, Math.min(100, qualityScore))

  return {
    passed: !hasCritical && !hasHigh,
    score: qualityScore,
    status: hasCritical ? "BLOCKED" : hasHigh ? "FLAGGED" : "APPROVED",
    flags,
    suggestions: suggestions.slice(0, 6),
    qualityScore,
    constitutionalCompatibility: hasCritical ? 0 : hasHigh ? 0.3 : 0.8,
    summary: hasCritical
      ? "Contenido bloqueado por violar principios fundamentales."
      : hasHigh
        ? "Contenido marcado para revisión por posibles problemas."
        : suggestions.length > 0
          ? "Contenido aceptable con sugerencias de mejora."
          : "Contenido adecuado para una propuesta legislativa.",
    provider: "heuristic",
    model: "local",
    latencyMs: Date.now() - startTime,
  }
}

// ─── Utilities ───────────────────────────────────────────────

function deduplicateFlags(flags: ContentFlag[]): ContentFlag[] {
  const seen = new Set<string>()
  return flags.filter((f) => {
    const key = `${f.category}:${f.severity}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
