import { NextRequest, NextResponse } from "next/server"
import { getSessionUser } from "@/lib/session"

// GET /api/bookmarks — Get user bookmarks
export async function GET(request: NextRequest) {
  const userId = (await getSessionUser())?.id ?? null
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ bookmarks: [] })
  }

  const { default: prisma } = await import("@/lib/prisma")

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId },
    include: {
      proposal: {
        include: { author: { select: { id: true, name: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({ bookmarks })
}

// POST /api/bookmarks — Toggle bookmark
export async function POST(request: NextRequest) {
  const userId = (await getSessionUser())?.id ?? null
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { proposalId } = await request.json()
    if (!proposalId) {
      return NextResponse.json({ error: "proposalId is required" }, { status: 400 })
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ bookmarked: true })
    }

    const { toggleBookmark } = await import("@/lib/db-helpers")
    const result = await toggleBookmark(userId, proposalId)

    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: "Failed to toggle bookmark" }, { status: 500 })
  }
}
