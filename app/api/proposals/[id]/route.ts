// GET /api/proposals/:id — a single proposal with its comments.
//
// Postgres-backed. Previously read the in-memory mock, so a page refresh could
// show a different proposal than the list it was reached from.

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiError } from "@/lib/api-error"
import { getSessionUser } from "@/lib/session"
import { serializeComment, serializeProposal } from "@/lib/proposal-serializer"

export const dynamic = "force-dynamic"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const proposal = await prisma.proposal.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, image: true } },
        _count: { select: { comments: true, votes: true } },
      },
    })
    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 })
    }

    const comments = await prisma.comment.findMany({
      where: { proposalId: id },
      orderBy: { createdAt: "asc" },
      take: 200,
      include: { user: { select: { id: true, name: true, image: true } } },
    })

    // Count the read, but never let a failed counter cost the citizen the page.
    prisma.proposal
      .update({ where: { id }, data: { views: { increment: 1 } } })
      .catch(() => {})

    // The caller's own vote, so the page can render its state correctly rather
    // than always starting from "not voted".
    const user = await getSessionUser()
    const myVote = user
      ? await prisma.vote.findUnique({
          where: { userId_proposalId: { userId: user.id, proposalId: id } },
          select: { voteType: true },
        })
      : null

    return NextResponse.json({
      proposal: serializeProposal(proposal),
      comments: comments.map(serializeComment),
      myVote: myVote?.voteType ?? null,
    })
  } catch (err) {
    return apiError(err)
  }
}
