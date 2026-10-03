// POST /api/votes — the lightweight signal vote (upvote / downvote) used to
// rank proposals in the feed.
//
// This is NOT the binding ballot. Binding, verifiable votes go through
// /api/vocdoni/vote/*, which is census-gated and produces an on-chain receipt.
// Keeping the two apart matters: this endpoint expresses popularity, the other
// decides law.
//
// Previously this returned a fabricated success with a random hex string
// dressed up as a blockchain hash, without writing anything. It now persists.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"
import { apiError } from "@/lib/api-error"

const Body = z.object({
  proposalId: z.string().min(1),
  voteType: z.enum(["UP", "DOWN"]),
})

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    const { proposalId, voteType } = Body.parse(await request.json())

    const proposal = await prisma.proposal.findUnique({
      where: { id: proposalId },
      select: { id: true },
    })
    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 })
    }

    const existing = await prisma.vote.findUnique({
      where: { userId_proposalId: { userId: user.id, proposalId } },
    })

    const result = await prisma.$transaction(async (tx) => {
      // Re-casting the same way retracts the vote; casting the other way flips
      // it. Both keep the denormalized counters on Proposal in step.
      if (existing?.voteType === voteType) {
        await tx.vote.delete({ where: { id: existing.id } })
        await tx.proposal.update({
          where: { id: proposalId },
          data: voteType === "UP" ? { upvotes: { decrement: 1 } } : { downvotes: { decrement: 1 } },
        })
        return { vote: null, action: "RETRACTED" as const }
      }

      if (existing) {
        const vote = await tx.vote.update({
          where: { id: existing.id },
          data: { voteType },
        })
        await tx.proposal.update({
          where: { id: proposalId },
          data:
            voteType === "UP"
              ? { upvotes: { increment: 1 }, downvotes: { decrement: 1 } }
              : { downvotes: { increment: 1 }, upvotes: { decrement: 1 } },
        })
        return { vote, action: "CHANGED" as const }
      }

      const vote = await tx.vote.create({
        // weight is always 1 — 1 person = 1 vote, never tier-derived.
        data: { userId: user.id, proposalId, voteType, weight: 1 },
      })
      await tx.proposal.update({
        where: { id: proposalId },
        data: voteType === "UP" ? { upvotes: { increment: 1 } } : { downvotes: { increment: 1 } },
      })
      return { vote, action: "CAST" as const }
    })

    const counts = await prisma.proposal.findUnique({
      where: { id: proposalId },
      select: { upvotes: true, downvotes: true },
    })

    return NextResponse.json(
      {
        action: result.action,
        voteType: result.vote?.voteType ?? null,
        upvotes: counts?.upvotes ?? 0,
        downvotes: counts?.downvotes ?? 0,
      },
      { status: result.action === "CAST" ? 201 : 200 }
    )
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }
    return apiError(err)
  }
}
