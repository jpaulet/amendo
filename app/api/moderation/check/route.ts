// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Content Moderation Check API
// Pre-screens content before submission using keyword + AI moderation
// ═══════════════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server"
import { preScreenContent } from "@/lib/content-moderation"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, contentType } = body

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'text' field" },
        { status: 400 }
      )
    }

    if (!contentType || !["signal", "proposal", "comment"].includes(contentType)) {
      return NextResponse.json(
        { error: "Invalid 'contentType'. Must be: signal, proposal, or comment" },
        { status: 400 }
      )
    }

    // Run pre-screen (fast, local, no API call)
    const result = preScreenContent(text)

    return NextResponse.json({
      status: result.status,
      flags: result.flags,
      labels: result.labels,
      confidence: result.confidence,
      requiresHumanReview: result.requiresHumanReview,
      authorMessage: result.authorMessage,
    })
  } catch (error) {
    console.error("Moderation check error:", error)
    return NextResponse.json(
      { error: "Moderation check failed" },
      { status: 500 }
    )
  }
}
