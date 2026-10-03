import { NextRequest, NextResponse } from "next/server"
import { getSessionUser } from "@/lib/session"

// GET /api/achievements — Get all achievements + user progress
export async function GET(request: NextRequest) {
  const userId = (await getSessionUser())?.id ?? null

  if (!process.env.DATABASE_URL) {
    // Return mock achievements
    const { ACHIEVEMENTS } = await import("@/lib/achievements")
    return NextResponse.json({
      achievements: ACHIEVEMENTS.map((a) => ({
        ...a,
        earned: false,
        earnedAt: null,
      })),
    })
  }

  const { default: prisma } = await import("@/lib/prisma")

  const allAchievements = await prisma.achievement.findMany({
    orderBy: { name: "asc" },
  })

  let userAchievements: Record<string, Date> = {}
  if (userId) {
    const earned = await prisma.userAchievement.findMany({
      where: { userId },
    })
    userAchievements = Object.fromEntries(
      earned.map((ua) => [ua.achievementId, ua.earnedAt])
    )
  }

  return NextResponse.json({
    achievements: allAchievements.map((a) => ({
      ...a,
      earned: a.id in userAchievements,
      earnedAt: userAchievements[a.id] || null,
    })),
  })
}
