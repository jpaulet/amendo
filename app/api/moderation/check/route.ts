// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Content Moderation Check API
// Full pipeline: regex pre-screen + AI deep review
// ═══════════════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server"
import { reviewContent } from "@/lib/ai/index"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, contentType } = body

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Falta el campo 'text' o no es válido" },
        { status: 400 }
      )
    }

    const validTypes = ["signal", "proposal", "comment", "idea", "borrador", "propuesta"]
    if (!contentType || !validTypes.includes(contentType)) {
      return NextResponse.json(
        { error: `Campo 'contentType' no válido. Debe ser: ${validTypes.join(", ")}` },
        { status: 400 }
      )
    }

    // Run full review pipeline (regex + AI)
    const result = await reviewContent({
      description: text,
      contentType,
    })

    return NextResponse.json({
      status: result.status,
      passed: result.passed,
      score: result.score,
      qualityScore: result.qualityScore,
      flags: result.flags,
      suggestions: result.suggestions,
      summary: result.summary,
      provider: result.provider,
      model: result.model,
      latencyMs: result.latencyMs,
    })
  } catch (error) {
    console.error("Moderation check error:", error)
    return NextResponse.json(
      { error: "Error en la verificación de moderación" },
      { status: 500 }
    )
  }
}
