import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// POST /api/comments — Add a comment to a proposal
export async function POST(request: NextRequest) {
  try {
    const { proposalId, body, userId, userName, parentId } = await request.json()

    if (!proposalId || !body || !userId) {
      return NextResponse.json(
        { error: "Missing required fields: proposalId, body, userId" },
        { status: 400 }
      )
    }

    const comment = await db.comments.create({
      body,
      parentId: parentId || null,
      userId,
      userName: userName || "Anonymous",
      proposalId,
    })

    return NextResponse.json(comment, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
