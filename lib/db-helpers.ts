import prisma from './prisma'
import type { Prisma } from "@prisma/client"

// Check if database is connected
export async function isDatabaseConnected(): Promise<boolean> {
  if (!process.env.DATABASE_URL) return false
  try {
    await prisma.$queryRaw`SELECT 1`
    return true
  } catch {
    return false
  }
}

// User helpers
export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: { profile: true },
  })
}

export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
    include: { profile: true },
  })
}

export async function createUser(data: { email: string; name: string; passwordHash: string }) {
  return prisma.user.create({
    data: {
      ...data,
      profile: { create: {} },
    },
    include: { profile: true },
  })
}

export async function updateUserXp(userId: string, xpToAdd: number) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { xp: { increment: xpToAdd } },
  })
  // Recalculate level
  const { calculateLevel } = await import('./xp')
  const newLevel = calculateLevel(user.xp)
  if (newLevel !== user.level) {
    await prisma.user.update({
      where: { id: userId },
      data: { level: newLevel },
    })
  }
  return user
}

// Activity logging
export async function logActivity(userId: string, type: string, xpEarned: number, metadata?: Record<string, unknown>) {
  return prisma.activity.create({
    // Prisma's InputJsonValue does not accept a bare Record<string, unknown>;
    // the value is JSON-serializable by contract, so assert at the boundary.
    data: {
      userId,
      type: type as any,
      xpEarned,
      metadata: (metadata ?? undefined) as Prisma.InputJsonValue | undefined,
    },
  })
}

// Proposal helpers
export async function getProposals(opts?: { category?: string; status?: string; search?: string; sort?: string; limit?: number; offset?: number; country?: string }) {
  const where: any = {}
  if (opts?.category) where.category = opts.category
  if (opts?.status) where.status = opts.status
  if (opts?.country) where.country = opts.country
  if (opts?.search) {
    where.OR = [
      { title: { contains: opts.search, mode: 'insensitive' } },
      { description: { contains: opts.search, mode: 'insensitive' } },
    ]
  }

  const orderBy: any = opts?.sort === 'new' ? { createdAt: 'desc' } : opts?.sort === 'top' ? { upvotes: 'desc' } : { upvotes: 'desc' }

  const [proposals, total] = await Promise.all([
    prisma.proposal.findMany({
      where,
      orderBy,
      skip: opts?.offset || 0,
      take: opts?.limit || 20,
      include: { author: { select: { id: true, name: true, image: true } }, _count: { select: { comments: true, votes: true } } },
    }),
    prisma.proposal.count({ where }),
  ])

  return { proposals, total }
}

export async function createProposal(data: { title: string; description: string; legalText?: string; originalInput?: string; category: string; country: string; authorId: string }) {
  return prisma.proposal.create({
    data: {
      ...data,
      category: data.category as any,
    },
    include: { author: { select: { id: true, name: true } } },
  })
}

// Vote helpers
export async function castVote(userId: string, proposalId: string, voteType: 'UP' | 'DOWN') {
  // Check for existing vote
  const existing = await prisma.vote.findUnique({
    where: { userId_proposalId: { userId, proposalId } },
  })

  if (existing) {
    if (existing.voteType === voteType) {
      // Remove vote (toggle off)
      await prisma.vote.delete({ where: { id: existing.id } })
      await prisma.proposal.update({
        where: { id: proposalId },
        data: voteType === 'UP' ? { upvotes: { decrement: 1 } } : { downvotes: { decrement: 1 } },
      })
      return { action: 'removed' }
    } else {
      // Change vote
      await prisma.vote.update({ where: { id: existing.id }, data: { voteType } })
      await prisma.proposal.update({
        where: { id: proposalId },
        data: voteType === 'UP'
          ? { upvotes: { increment: 1 }, downvotes: { decrement: 1 } }
          : { upvotes: { decrement: 1 }, downvotes: { increment: 1 } },
      })
      return { action: 'changed' }
    }
  }

  // New vote
  const vote = await prisma.vote.create({
    data: { userId, proposalId, voteType },
  })
  await prisma.proposal.update({
    where: { id: proposalId },
    data: voteType === 'UP' ? { upvotes: { increment: 1 } } : { downvotes: { increment: 1 } },
  })
  return { action: 'created', vote }
}

// Notification helpers
export async function createNotification(userId: string, type: string, title: string, body: string, link?: string) {
  return prisma.notification.create({
    data: { userId, type: type as any, title, body, link },
  })
}

export async function getUnreadNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId, read: false },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })
}

// Bookmark helpers
export async function toggleBookmark(userId: string, proposalId: string) {
  const existing = await prisma.bookmark.findUnique({
    where: { userId_proposalId: { userId, proposalId } },
  })
  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } })
    return { bookmarked: false }
  }
  await prisma.bookmark.create({ data: { userId, proposalId } })
  return { bookmarked: true }
}

// Login streak
export async function updateLoginStreak(userId: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const streak = await prisma.loginStreak.findUnique({ where: { userId } })

  if (!streak) {
    return prisma.loginStreak.create({
      data: { userId, currentStreak: 1, longestStreak: 1, lastLoginDate: today },
    })
  }

  const lastLogin = new Date(streak.lastLoginDate)
  lastLogin.setHours(0, 0, 0, 0)
  const diffDays = Math.floor((today.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return streak // Already logged in today
  if (diffDays === 1) {
    // Consecutive day
    const newStreak = streak.currentStreak + 1
    return prisma.loginStreak.update({
      where: { userId },
      data: {
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, streak.longestStreak),
        lastLoginDate: today,
      },
    })
  }
  // Streak broken
  return prisma.loginStreak.update({
    where: { userId },
    data: { currentStreak: 1, lastLoginDate: today },
  })
}
