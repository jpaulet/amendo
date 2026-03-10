import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// GET /api/proposals — List proposals with optional filtering
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get("category") || undefined
  const status = searchParams.get("status") || undefined
  const search = searchParams.get("q") || undefined
  const sort = searchParams.get("sort") || "hot"
  const limit = parseInt(searchParams.get("limit") || "20", 10)
  const offset = parseInt(searchParams.get("offset") || "0", 10)

  const proposals = await db.proposals.findMany({ category, status, search, sort, limit, offset })
  const total = await db.proposals.count()

  return NextResponse.json({
    proposals,
    total,
    limit,
    offset,
    hasMore: offset + proposals.length < total,
  })
}

// POST /api/proposals — Create a new proposal
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, legalText, originalInput, category, country, authorId, authorName } = body

    if (!title || !description || !category) {
      return NextResponse.json({ error: "Missing required fields: title, description, category" }, { status: 400 })
    }

    const proposal = await db.proposals.create({
      title,
      description,
      legalText: legalText || null,
      originalInput: originalInput || null,
      category,
      country: country || "ES",
      status: "ACTIVE",
      vocdoniProcessId: null,
      authorId: authorId || "anonymous",
      authorName: authorName || "Anonymous Citizen",
    })

    return NextResponse.json(proposal, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
