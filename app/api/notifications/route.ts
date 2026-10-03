import { NextRequest, NextResponse } from "next/server"
import { getSessionUser } from "@/lib/session"

// GET /api/notifications — Get user notifications
export async function GET(request: NextRequest) {
  const userId = (await getSessionUser())?.id ?? null
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!process.env.DATABASE_URL) {
    // Mock notifications
    return NextResponse.json({
      notifications: [
        { id: "n1", type: "VOTE_RECEIVED", title: "New vote", body: "Someone voted on your proposal", read: false, createdAt: new Date().toISOString() },
        { id: "n2", type: "ACHIEVEMENT_EARNED", title: "Achievement unlocked!", body: "You earned First Steps", read: false, createdAt: new Date().toISOString() },
      ],
      unreadCount: 2,
    })
  }

  const { default: prisma } = await import("@/lib/prisma")

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.notification.count({
      where: { userId, read: false },
    }),
  ])

  return NextResponse.json({ notifications, unreadCount })
}

// PATCH /api/notifications — Mark notifications as read
export async function PATCH(request: NextRequest) {
  const userId = (await getSessionUser())?.id ?? null
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { ids } = await request.json()

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ updated: ids?.length || 0 })
    }

    const { default: prisma } = await import("@/lib/prisma")

    if (ids && Array.isArray(ids)) {
      await prisma.notification.updateMany({
        where: { id: { in: ids }, userId },
        data: { read: true },
      })
    } else {
      // Mark all as read
      await prisma.notification.updateMany({
        where: { userId, read: false },
        data: { read: true },
      })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to update notifications" }, { status: 500 })
  }
}
