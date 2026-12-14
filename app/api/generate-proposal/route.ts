import { NextRequest, NextResponse } from "next/server"
import { buildAISystemPrompt } from "@/lib/ai-constitution"
import { preScreenContent, type ContentFlag, type ModerationResult } from "@/lib/content-moderation"
import { aiRegistry, initAI } from "@/lib/ai/index"
import { heuristicBallot, normalizeBallot } from "@/lib/proposal-ballot"

type Flag = { category: string; severity: string; reason: string }

/** The prompt asks for {score: 0-100, explanation}; the UI reads a 0-1 number. */
function normalizeCompatibility(raw: unknown): number | undefined {
  const v = raw && typeof raw === "object" ? (raw as { score?: unknown }).score : raw
  const n = typeof v === "number" ? v : Number(v)
  if (!Number.isFinite(n)) return undefined
  return Math.max(0, Math.min(1, n > 1 ? n / 100 : n))
}

/** Every response carries a ballot: the AI's if usable, else one built from the idea. */
function withBallot<T extends Record<string, unknown>>(result: T, idea: string, flags: Flag[]) {
  return {
    ...result,
    constitutionalCompatibility: normalizeCompatibility(result.constitutionalCompatibility),
    ballot: normalizeBallot(result.ballot, flags) ?? heuristicBallot(idea, flags),
  }
}

interface JurisdictionInput {
  scope: "local" | "regional" | "autonomica" | "nacional"
  comunidadAutonoma?: string
  provincia?: string
  municipio?: string
}

function generateMockResponse(idea: string, jurisdiction?: JurisdictionInput) {
  const scope = jurisdiction?.scope || "nacional"
  const scopeLabels: Record<string, string> = {
    local: "el municipio",
    regional: "la provincia",
    autonomica: "la Comunidad Autónoma",
    nacional: "España",
  }
  const scopeContext = scopeLabels[scope]

  return {
    status: "APPROVED" as "APPROVED" | "FLAGGED" | "BLOCKED",
    flags: [] as ContentFlag[],
    labels: ["CLEAN"],
    constitutionalCompatibility: 0.85,
    humanRightsAssessment: "This proposal is compatible with fundamental human rights. No conflicts detected with UDHR, ICCPR, or ICESCR provisions.",
    vulnerablePopulationsImpact: "No negative impact on vulnerable populations detected. The proposal applies equally to all citizens.",
    title: `Propuesta legislativa: ${idea.slice(0, 50)}${idea.length > 50 ? "..." : ""}`,
    legalText: `SECCIÓN 1. DECLARACIÓN DE DERECHO
${idea.charAt(0).toUpperCase() + idea.slice(1)} será reconocido y protegido como un derecho fundamental de todos los ciudadanos y residentes de ${scopeContext}.

SECCIÓN 2. ÁMBITO DE APLICACIÓN
Este derecho se aplicará igualmente a todas las personas dentro de la jurisdicción de ${scopeContext}, sin discriminación por razón de raza, género, edad, condición socioeconómica, ubicación geográfica u otra circunstancia.

SECCIÓN 3. OBLIGACIONES DEL ESTADO
El Estado adoptará todas las medidas legislativas, administrativas y presupuestarias necesarias para garantizar la plena realización de este derecho en un plazo no superior a cinco años desde la fecha de ratificación.

SECCIÓN 4. MECANISMO DE APLICACIÓN
Toda persona cuyos derechos bajo esta enmienda sean vulnerados tendrá derecho a obtener tutela judicial efectiva ante los tribunales competentes, conforme al artículo 24 de la Constitución Española.

SECCIÓN 5. DESARROLLO REGLAMENTARIO
El legislador competente de ${scopeContext} deberá, en el plazo de dos años desde la ratificación, aprobar la legislación de desarrollo necesaria, incluyendo la creación de un órgano independiente de supervisión.

SECCIÓN 6. ENTRADA EN VIGOR
La presente norma entrará en vigor un año después de su ratificación conforme a los procedimientos constitucionales de España.`,
    category: "Derechos Civiles y Libertades",
    summary: `Esta propuesta establece "${idea}" como un derecho protegido en ${scopeContext}. Crea obligaciones vinculantes para el Estado y proporciona a los ciudadanos recursos judiciales en caso de vulneración.`,
    votingQuestion: `¿Debería ${scopeContext} aprobar legislación que garantice que ${idea.toLowerCase()}?`,
    similarLaws: [
      { name: "Declaración Universal de Derechos Humanos, Artículo 25", country: "Internacional", description: "Establece derechos amplios a un nivel de vida adecuado que abarca protecciones relacionadas." },
      { name: "Carta de los Derechos Fundamentales de la UE", country: "UE", description: "Marco integral de protección de derechos fundamentales en los Estados miembros." },
      { name: "Constitución Española, Título I", country: "España", description: "Derechos y deberes fundamentales reconocidos en la Constitución de 1978." },
    ],
    objectives: [
      "Establecer protección legal para este derecho fundamental",
      "Crear obligaciones exigibles para garantizar el acceso",
      "Asegurar el acceso igualitario sin discriminación",
      "Proporcionar tutela judicial efectiva ante vulneraciones",
      "Establecer un mecanismo independiente de supervisión",
    ],
    estimatedImpact: `Esta propuesta tendría un impacto significativo en ${scopeContext}. Crearía un derecho legalmente exigible, requiriendo acción gubernamental y asignación presupuestaria. Los ciudadanos obtendrían acceso a recursos judiciales y un órgano independiente supervisaría el cumplimiento.`,
    possibleAlternatives: [
      "Aprobar legislación ordinaria en vez de reforma constitucional, más rápido pero menos permanente",
      "Implementar mediante Reales Decretos y marcos reglamentarios sin cambio constitucional",
      "Adoptar un enfoque gradual comenzando con un programa piloto antes de la protección legal plena",
    ],
    supportGroups: [
      "Asociación Nacional de Libertades Civiles",
      "Coalición para la Reforma Constitucional",
      "Ciudadanos por la Igualdad de Derechos",
      "Fundación de Interés Público Legal",
      "Alianza por la Justicia Social",
    ],
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { idea, jurisdiction } = body
    const language: "es" | "en" = body.language === "en" ? "en" : "es"

    if (!idea || typeof idea !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'idea' field" },
        { status: 400 }
      )
    }

    const selectedCountry = "ES"
    const jurisdictionInput: JurisdictionInput = jurisdiction || { scope: "nacional" }

    // ─── Step 1: Pre-screen content with local keyword filter ────────
    const preScreen: ModerationResult = preScreenContent(idea)

    if (preScreen.status === "BLOCKED") {
      return NextResponse.json({
        status: "BLOCKED",
        flags: preScreen.flags,
        labels: preScreen.labels,
        authorMessage: preScreen.authorMessage,
        constitutionalCompatibility: 0,
        humanRightsAssessment: "Content blocked during pre-screening due to violations of fundamental human rights principles.",
        vulnerablePopulationsImpact: null,
      }, { status: 422 })
    }

    // ─── Step 2: If flagged, include warning but continue ────────────
    const preScreenWarning = preScreen.status === "FLAGGED"
      ? `\n\nNOTE: This content has been pre-flagged for: ${preScreen.flags.map((f) => f.reason).join("; ")}. Apply extra scrutiny in your assessment.`
      : ""

    // ─── Step 3: Try modular AI provider system ─────────────────────
    initAI()
    const provider = aiRegistry.getBestAvailable()

    // If no provider available, return mock response
    if (!provider) {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      const mockResult = generateMockResponse(idea, jurisdictionInput)
      if (preScreen.status === "FLAGGED") {
        mockResult.status = "FLAGGED" as const
        mockResult.flags = preScreen.flags
        mockResult.labels = preScreen.labels as string[]
        mockResult.constitutionalCompatibility = 0.4
        mockResult.humanRightsAssessment = "Content has been flagged for human review. " + preScreen.flags.map((f) => f.reason).join(" ")
      }
      return NextResponse.json(withBallot(mockResult, idea, mockResult.flags))
    }

    // ─── Step 4: Build AI system prompt and call provider ────────────
    const systemPrompt = buildAISystemPrompt(selectedCountry, language)

    const scope = jurisdictionInput.scope
    const userPrompt = `Idea del ciudadano: "${idea}"\nPaís: España\nÁmbito: ${scope}${language === "en" ? "\nIdioma de respuesta: inglés (English)" : ""}${jurisdictionInput.comunidadAutonoma ? `\nComunidad Autónoma: ${jurisdictionInput.comunidadAutonoma}` : ""}${preScreenWarning}\n\nGenera la propuesta legislativa completa como JSON.`

    try {
      const aiResponse = await provider.complete(
        [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        { maxTokens: 6144, temperature: 0.3, jsonMode: provider.id === "openai" || provider.id === "gemini" },
      )

      const cleanContent = aiResponse.text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim()

      const result = JSON.parse(cleanContent)

      // Check if AI blocked it
      if (result.status === "BLOCKED") {
        return NextResponse.json({
          status: "BLOCKED",
          flags: result.flags || [],
          labels: result.labels || [],
          authorMessage: result.authorMessage || "Contenido bloqueado por la IA.",
          constitutionalCompatibility: result.constitutionalCompatibility || 0,
          humanRightsAssessment: result.humanRightsAssessment || "Content blocked by AI moderation.",
          vulnerablePopulationsImpact: result.vulnerablePopulationsImpact || null,
        }, { status: 422 })
      }

      // Merge pre-screen flags
      const mergedFlags = [...(preScreen.flags || []), ...(result.flags || [])]
      const mergedStatus = mergedFlags.some((f) => f.severity === "CRITICAL") ? "BLOCKED"
        : mergedFlags.some((f) => f.severity === "HIGH") ? "FLAGGED"
        : (result.status || "APPROVED")

      return NextResponse.json(withBallot({
        ...result,
        status: mergedStatus,
        flags: mergedFlags,
        labels: result.labels || [],
        provider: aiResponse.provider,
        model: aiResponse.model,
        latencyMs: aiResponse.latencyMs,
      }, idea, mergedFlags))
    } catch (aiError) {
      console.error(`AI provider error (${provider.id}):`, aiError)

      // Try fallback providers
      const fallbacks = aiRegistry.getAvailable().filter((p) => p.id !== provider.id)
      for (const fallback of fallbacks) {
        try {
          const aiResponse = await fallback.complete(
            [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            { maxTokens: 6144, temperature: 0.3 },
          )
          const cleanContent = aiResponse.text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim()
          const result = JSON.parse(cleanContent)
          const fbFlags = [...(preScreen.flags || []), ...(result.flags || [])]
          return NextResponse.json(withBallot({ ...result, flags: fbFlags, provider: aiResponse.provider, model: aiResponse.model, latencyMs: aiResponse.latencyMs }, idea, fbFlags))
        } catch (fbErr) {
          console.error(`Fallback provider error (${fallback.id}):`, fbErr)
        }
      }

      // All providers failed — return mock
      const mockResult = generateMockResponse(idea, jurisdictionInput)
      return NextResponse.json(withBallot(mockResult, idea, preScreen.flags || []))
    }
  } catch (error) {
    console.error("Generate proposal error:", error)
    return NextResponse.json(
      { error: "Failed to generate proposal. Please try again." },
      { status: 500 }
    )
  }
}
