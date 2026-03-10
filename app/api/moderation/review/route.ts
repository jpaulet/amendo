// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Moderation Review Queue API
// Admin/moderator endpoints for reviewing flagged content
// ═══════════════════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server"

// GET — List items in review queue
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status") || "PENDING"
  const contentType = searchParams.get("contentType")
  const page = parseInt(searchParams.get("page") || "1", 10)
  const limit = parseInt(searchParams.get("limit") || "20", 10)

  // In production: check admin/moderator auth, query ReviewQueue table
  // Mock response for development
  const mockItems = [
    {
      id: "rev_1",
      contentType: "proposal",
      contentId: "prop_abc",
      status: "PENDING",
      priority: 3,
      flags: [
        { category: "RELIGIOUS_PERSECUTION", severity: "HIGH", reason: "Content may target a specific religious group." },
      ],
      labels: ["FLAGGED_REVIEW", "POLITICALLY_SENSITIVE"],
      contentPreview: "Ban all [religious group] from public office...",
      authorId: "user_123",
      flagCount: 4,
      createdAt: new Date().toISOString(),
    },
    {
      id: "rev_2",
      contentType: "signal",
      contentId: "sig_def",
      status: "PENDING",
      priority: 1,
      flags: [
        { category: "OTHER", severity: "MEDIUM", reason: "Community-flagged as potentially misleading." },
      ],
      labels: ["COMMUNITY_FLAGGED"],
      contentPreview: "We should eliminate income tax completely...",
      authorId: "user_456",
      flagCount: 3,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
  ]

  const filtered = contentType
    ? mockItems.filter((item) => item.contentType === contentType)
    : mockItems

  return NextResponse.json({
    items: filtered.filter((item) => item.status === status),
    pagination: {
      page,
      limit,
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / limit),
    },
  })
}

// POST — Submit review decision
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { reviewId, decision, notes } = body

    if (!reviewId || typeof reviewId !== "string") {
      return NextResponse.json({ error: "Missing 'reviewId'" }, { status: 400 })
    }
    if (!decision || !["APPROVE", "REJECT", "REVISE"].includes(decision)) {
      return NextResponse.json({ error: "Invalid 'decision'. Must be: APPROVE, REJECT, or REVISE" }, { status: 400 })
    }

    // In production:
    // 1. Verify admin/moderator auth
    // 2. Update ReviewQueue record
    // 3. Update ContentModeration record
    // 4. Notify author of decision
    // 5. If REJECT, hide/suspend content
    // 6. If REVISE, prompt author to edit
    // 7. Log the review action

    return NextResponse.json({
      success: true,
      review: {
        id: reviewId,
        decision,
        notes: notes || null,
        decidedAt: new Date().toISOString(),
        authorNotified: true,
      },
    })
  } catch (error) {
    console.error("Review submission error:", error)
    return NextResponse.json(
      { error: "Failed to submit review" },
      { status: 500 }
    )
  }
}
