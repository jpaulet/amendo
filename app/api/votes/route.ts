import { NextRequest, NextResponse } from "next/server"

// POST /api/votes — Cast a vote on a proposal
export async function POST(request: NextRequest) {
  try {
    const { proposalId, voteType, userId } = await request.json()

    if (!proposalId || !voteType || !userId) {
      return NextResponse.json(
        { error: "Missing required fields: proposalId, voteType, userId" },
        { status: 400 }
      )
    }

    if (!["UP", "DOWN"].includes(voteType)) {
      return NextResponse.json({ error: "voteType must be UP or DOWN" }, { status: 400 })
    }

    // In production: check user auth, check existing vote, update DB, submit to Vocdoni
    // For now, return mock success
    return NextResponse.json({
      id: `vote_${Date.now()}`,
      proposalId,
      voteType,
      userId,
      weight: 1,
      voteHash: `0x${Math.random().toString(16).substr(2, 40)}`,
      createdAt: new Date().toISOString(),
    }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
