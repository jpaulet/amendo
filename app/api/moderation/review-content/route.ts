// ============================================================
// Content Review API — Unified AI + Regex pipeline
// Uses the modular AI provider system (Claude → OpenAI → Gemini → heuristic)
// ============================================================

import { NextRequest, NextResponse } from "next/server"
import { reviewContent } from "@/lib/ai/index"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, contentType, context } = body

    if (!description || typeof description !== "string") {
      return NextResponse.json({ error: "Falta el campo 'description'" }, { status: 400 })
    }

    const result = await reviewContent({
      title: title || undefined,
      description,
      contentType: contentType || "idea",
      context: context || undefined,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error("Review content error:", error)
    return NextResponse.json({ error: "Error en la revisión de contenido" }, { status: 500 })
  }
}
