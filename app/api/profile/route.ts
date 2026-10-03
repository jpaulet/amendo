import { NextRequest, NextResponse } from "next/server"
import { getSessionUser } from "@/lib/session"

// GET /api/profile — Get user profile
export async function GET(request: NextRequest) {
  const userId = (await getSessionUser())?.id ?? null
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      id: userId,
      name: "John Citizen",
      email: "john@example.com",
      tier: "MEMBER",
      xp: 150,
      level: 3,
      profile: { displayName: null, avatarUrl: null, website: null, organization: null, publicProfile: true },
      stats: { proposals: 0, votes: 0, comments: 0, followers: 0, following: 0 },
      achievements: [],
      streak: { currentStreak: 0, longestStreak: 0 },
    })
  }

  const { default: prisma } = await import("@/lib/prisma")

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      _count: {
        select: {
          proposals: true,
          votes: true,
          comments: true,
          followers: true,
          following: true,
        },
      },
    },
  })

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  // Get achievements
  const achievements = await prisma.userAchievement.findMany({
    where: { userId },
    include: { achievement: true },
    orderBy: { earnedAt: "desc" },
  })

  // Get login streak
  const streak = await prisma.loginStreak.findUnique({ where: { userId } })

  return NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
    tier: user.tier,
    xp: user.xp,
    level: user.level,
    country: user.country,
    createdAt: user.createdAt,
    profile: user.profile,
    stats: {
      proposals: user._count.proposals,
      votes: user._count.votes,
      comments: user._count.comments,
      followers: user._count.followers,
      following: user._count.following,
    },
    achievements: achievements.map((ua) => ({
      ...ua.achievement,
      earnedAt: ua.earnedAt,
    })),
    streak: streak ? {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
    } : { currentStreak: 0, longestStreak: 0 },
  })
}

// PATCH /api/profile — Update user profile
export async function PATCH(request: NextRequest) {
  const userId = (await getSessionUser())?.id ?? null
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { name, bio, country, locale, displayName, avatarUrl, website, twitter, github, organization, expertise, publicProfile } = body

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ message: "Profile updated" })
    }

    const { default: prisma } = await import("@/lib/prisma")

    // Update user fields
    const userUpdate: Record<string, unknown> = {}
    if (name !== undefined) userUpdate.name = name
    if (bio !== undefined) userUpdate.bio = bio
    if (country !== undefined) userUpdate.country = country
    if (locale !== undefined) userUpdate.locale = locale

    if (Object.keys(userUpdate).length > 0) {
      await prisma.user.update({ where: { id: userId }, data: userUpdate })
    }

    // Update profile fields
    const profileUpdate: Record<string, unknown> = {}
    if (displayName !== undefined) profileUpdate.displayName = displayName
    if (avatarUrl !== undefined) profileUpdate.avatarUrl = avatarUrl
    if (website !== undefined) profileUpdate.website = website
    if (twitter !== undefined) profileUpdate.twitter = twitter
    if (github !== undefined) profileUpdate.github = github
    if (organization !== undefined) profileUpdate.organization = organization
    if (expertise !== undefined) profileUpdate.expertise = expertise
    if (publicProfile !== undefined) profileUpdate.publicProfile = publicProfile

    if (Object.keys(profileUpdate).length > 0) {
      await prisma.userProfile.upsert({
        where: { userId },
        update: profileUpdate,
        create: { userId, ...profileUpdate },
      })
    }

    return NextResponse.json({ message: "Profile updated" })
  } catch (error) {
    console.error("[Profile] Update error:", error)
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
  }
}
