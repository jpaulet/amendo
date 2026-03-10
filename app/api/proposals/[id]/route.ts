import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// GET /api/proposals/:id — Get a single proposal with comments
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const proposal = await db.proposals.findById(id)

  if (!proposal) {
    return NextResponse.json({ error: "Proposal not found" }, { status: 404 })
  }

  const comments = await db.comments.findByProposalId(id)

  return NextResponse.json({ proposal, comments })
}
