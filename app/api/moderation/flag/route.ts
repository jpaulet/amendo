// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Community Flag API
// Allows citizens to flag content for review
// ═══════════════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server"
import { calculateFlagEscalation } from "@/lib/content-moderation"

const VALID_CATEGORIES = [
  "RACISM", "SEXISM", "RELIGIOUS_PERSECUTION", "LGBTQ_DISCRIMINATION",
  "FASCISM", "GENOCIDE_INCITEMENT", "DISABILITY_DISCRIMINATION",
  "AGE_DISCRIMINATION", "CHILD_EXPLOITATION", "SLAVERY", "TORTURE",
  "SPAM", "MISINFORMATION", "OFF_TOPIC", "OTHER",
] as const

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { contentId, contentType, category, reason, description } = body

    // Validation
    if (!contentId || typeof contentId !== "string") {
      return NextResponse.json({ error: "Missing 'contentId'" }, { status: 400 })
    }
    if (!contentType || !["signal", "proposal", "comment"].includes(contentType)) {
      return NextResponse.json({ error: "Invalid 'contentType'" }, { status: 400 })
    }
    if (!category || !VALID_CATEGORIES.includes(category)) {
      return NextResponse.json({ error: `Invalid 'category'. Must be one of: ${VALID_CATEGORIES.join(", ")}` }, { status: 400 })
    }
    if (!reason || typeof reason !== "string" || reason.length < 10) {
      return NextResponse.json({ error: "'reason' must be at least 10 characters" }, { status: 400 })
    }

    // In production, this would:
    // 1. Check auth (require at least MEMBER tier)
    // 2. Check for duplicate flags from same user
    // 3. Save to CommunityFlag table
    // 4. Fetch current flag count and views for content
    // 5. Calculate escalation

    // Mock response — simulating a content with some existing flags
    const mockFlagCount = Math.floor(Math.random() * 5) + 1
    const mockViews = Math.floor(Math.random() * 500) + 50
    const escalation = calculateFlagEscalation(mockFlagCount, mockViews)

    return NextResponse.json({
      success: true,
      flag: {
        contentId,
        contentType,
        category,
        reason,
        description: description || null,
        createdAt: new Date().toISOString(),
      },
      escalation: {
        action: escalation.action,
        reason: escalation.reason,
        totalFlags: mockFlagCount,
        totalViews: mockViews,
      },
    })
  } catch (error) {
    console.error("Community flag error:", error)
    return NextResponse.json(
      { error: "Failed to submit flag" },
      { status: 500 }
    )
  }
}
