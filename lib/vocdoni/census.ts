// Census membership: which citizens may cast a binding vote, and how they are
// projected into the Vocdoni organization memberbase.
//
// POLICY — census eligibility requires VERIFIED (government eID) or EXPERT.
// Lower tiers participate fully in signalling, debating and proposing; they
// simply do not cast the binding seasonal ballot. This is the sybil-resistance
// boundary of the platform.
//
// Every eligible citizen becomes exactly one member, so the census carries one
// vote per person by construction.

import { createHmac } from "node:crypto"
import { prisma } from "@/lib/prisma"
import { getVotingProvider } from "./index"
import type { CensusMemberInput } from "./types"

/** Tiers that may cast a binding vote. */
export const CENSUS_ELIGIBLE_TIERS = ["VERIFIED", "EXPERT"] as const

/**
 * Stable pseudonymous member number.
 *
 * Derived via HMAC so it is deterministic (re-syncing a user yields the same
 * member) but not reversible to a user id by anyone reading the Vocdoni
 * memberbase. Keyed on NEXTAUTH_SECRET, which is already required to boot.
 */
export function memberNumberFor(userId: string): string {
  const key = process.env.NEXTAUTH_SECRET
  if (!key) throw new Error("NEXTAUTH_SECRET is required to derive census member numbers")
  return createHmac("sha256", key).update(`census:${userId}`).digest("hex").slice(0, 24)
}

export function isCensusEligible(tier: string, isBanned: boolean): boolean {
  return !isBanned && (CENSUS_ELIGIBLE_TIERS as readonly string[]).includes(tier)
}

/**
 * Push every eligible citizen who is not yet a member into the memberbase and
 * record the mapping. Idempotent: already-synced users are skipped.
 */
export async function syncEligibleCitizens(): Promise<{ synced: number; alreadyMembers: number }> {
  const eligible = await prisma.user.findMany({
    where: {
      tier: { in: [...CENSUS_ELIGIBLE_TIERS] as never },
      isBanned: false,
      emailVerified: { not: null },
      vocdoniMember: null,
    },
    select: { id: true, email: true, name: true },
  })

  const alreadyMembers = await prisma.vocdoniCensusMember.count()
  if (eligible.length === 0) return { synced: 0, alreadyMembers }

  const payload: CensusMemberInput[] = eligible.map((u) => ({
    userId: u.id,
    email: u.email,
    name: u.name ?? undefined,
    memberNumber: memberNumberFor(u.id),
  }))

  const result = await getVotingProvider().syncCensusMembers(payload)

  await prisma.$transaction(
    result.members.map((m) =>
      prisma.vocdoniCensusMember.upsert({
        where: { userId: m.userId },
        create: { userId: m.userId, memberId: m.memberId, memberNumber: m.memberNumber },
        update: { memberId: m.memberId, syncedAt: new Date() },
      })
    )
  )

  return { synced: result.synced, alreadyMembers }
}

/** Vocdoni member ids of everyone currently entitled to vote. */
export async function currentCensusMemberIds(): Promise<string[]> {
  const members = await prisma.vocdoniCensusMember.findMany({
    where: { user: { isBanned: false, tier: { in: [...CENSUS_ELIGIBLE_TIERS] as never } } },
    select: { memberId: true },
  })
  return members.map((m) => m.memberId)
}
