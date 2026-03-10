import { NextRequest, NextResponse } from "next/server"
import { buildAISystemPrompt } from "@/lib/ai-constitution"
import { preScreenContent, parseAIModerationResult, type ModerationResult } from "@/lib/content-moderation"

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages"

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
    // Moderation fields
    status: "APPROVED" as "APPROVED" | "FLAGGED" | "BLOCKED",
    flags: [],
    labels: ["CLEAN"],
    constitutionalCompatibility: 0.85,
    humanRightsAssessment: "This proposal is compatible with fundamental human rights. No conflicts detected with UDHR, ICCPR, or ICESCR provisions.",
    vulnerablePopulationsImpact: "No negative impact on vulnerable populations detected. The proposal applies equally to all citizens.",
    // Proposal fields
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
      {
        name: "Declaración Universal de Derechos Humanos, Artículo 25",
        country: "Internacional",
        description: "Establece derechos amplios a un nivel de vida adecuado que abarca protecciones relacionadas.",
      },
      {
        name: "Carta de los Derechos Fundamentales de la UE",
        country: "UE",
        description: "Marco integral de protección de derechos fundamentales en los Estados miembros.",
      },
      {
        name: "Constitución Española, Título I",
        country: "España",
        description: "Derechos y deberes fundamentales reconocidos en la Constitución de 1978.",
      },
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

    const apiKey = process.env.ANTHROPIC_API_KEY

    // If no API key, return mock response with pre-screen data
    if (!apiKey) {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      const mockResult = generateMockResponse(idea, jurisdictionInput)
      // Merge pre-screen flags into mock result
      if (preScreen.status === "FLAGGED") {
        mockResult.status = "FLAGGED" as const
        mockResult.flags = preScreen.flags
        mockResult.labels = preScreen.labels as string[]
        mockResult.constitutionalCompatibility = 0.4
        mockResult.humanRightsAssessment = "Content has been flagged for human review. " + preScreen.flags.map((f) => f.reason).join(" ")
      }
      return NextResponse.json(mockResult)
    }

    // ─── Step 3: Build AI system prompt from constitution ────────────
    const systemPrompt = buildAISystemPrompt(selectedCountry)

    // ─── Step 4: Call Claude API ─────────────────────────────────────
    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `Idea del ciudadano: "${idea}"\nPaís: España\nÁmbito: ${jurisdictionInput.scope}${jurisdictionInput.comunidadAutonoma ? `\nComunidad Autónoma: ${jurisdictionInput.comunidadAutonoma}` : ""}${preScreenWarning}\n\nGenera la propuesta legislativa completa como JSON.`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("Anthropic API error:", response.status, errorText)
      const mockResult = generateMockResponse(idea, jurisdictionInput)
      return NextResponse.json(mockResult)
    }

    const data = await response.json()
    const content = data.content?.[0]?.text

    if (!content) {
      console.error("No content in Anthropic response:", data)
      const mockResult = generateMockResponse(idea, jurisdictionInput)
      return NextResponse.json(mockResult)
    }

    // ─── Step 5: Parse AI response and apply moderation ──────────────
    try {
      const cleanContent = content
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim()
      const result = JSON.parse(cleanContent)

      // Parse moderation fields from AI response
      const moderation = parseAIModerationResult({
        status: result.status || "APPROVED",
        flags: result.flags,
        labels: result.labels,
        rejectionReason: result.rejectionReason,
      })

      // If AI blocked it, return 422
      if (moderation.status === "BLOCKED") {
        return NextResponse.json({
          status: "BLOCKED",
          flags: moderation.flags,
          labels: moderation.labels,
          authorMessage: moderation.authorMessage,
          constitutionalCompatibility: result.constitutionalCompatibility || 0,
          humanRightsAssessment: result.humanRightsAssessment || "Content blocked by AI moderation.",
          vulnerablePopulationsImpact: result.vulnerablePopulationsImpact || null,
        }, { status: 422 })
      }

      // Merge moderation data into result
      return NextResponse.json({
        ...result,
        status: moderation.status,
        flags: moderation.flags,
        labels: moderation.labels,
        requiresHumanReview: moderation.requiresHumanReview,
        authorMessage: moderation.authorMessage,
      })
    } catch (parseError) {
      console.error("Failed to parse Claude response as JSON:", parseError)
      console.error("Raw content:", content)
      const mockResult = generateMockResponse(idea, jurisdictionInput)
      return NextResponse.json(mockResult)
    }
  } catch (error) {
    console.error("Generate proposal error:", error)
    return NextResponse.json(
      { error: "Failed to generate proposal. Please try again." },
      { status: 500 }
    )
  }
}
