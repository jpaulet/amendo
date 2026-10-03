// POST /api/comments — add a comment to a proposal (AI review runs first).
// GET  /api/comments?proposalId=… — a proposal's comments.
//
// Postgres-backed. Two defects are fixed here at once: the route read the
// in-memory mock, and it took `userId`/`userName` from the request body, so a
// caller could post as anybody. Identity now comes from the session.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"
import { apiError } from "@/lib/api-error"
import { clientKey, rateLimit } from "@/lib/rate-limit"
import { serializeComment } from "@/lib/proposal-serializer"
import { reviewContent } from "@/lib/ai/index"

export const dynamic = "force-dynamic"

const COMMENT_INCLUDE = { user: { select: { id: true, name: true, image: true } } }

const Body = z.object({
  proposalId: z.string().min(1),
  // The proposal page posts `text`; `body` is accepted too so existing callers
  // keep working.
  body: z.string().trim().min(1).max(5_000).optional(),
  text: z.string().trim().min(1).max(5_000).optional(),
  parentId: z.string().min(1).optional().nullable(),
}).refine((v) => v.body || v.text, { message: "A comment cannot be empty." })

export async function GET(request: NextRequest) {
  try {
    const proposalId = new URL(request.url).searchParams.get("proposalId")
    if (!proposalId) {
      return NextResponse.json({ error: "proposalId is required" }, { status: 400 })
    }
    const comments = await prisma.comment.findMany({
      where: { proposalId },
      orderBy: { createdAt: "asc" },
      take: 200,
      include: COMMENT_INCLUDE,
    })
    return NextResponse.json({ comments: comments.map(serializeComment) })
  } catch (err) {
    return apiError(err)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    rateLimit(`comment:${user.id}`, { limit: 20, windowSeconds: 600 })
    rateLimit(`comment-ip:${clientKey(request)}`, { limit: 60, windowSeconds: 600 })

    const parsed = Body.parse(await request.json())
    const text = (parsed.body ?? parsed.text)!

    const proposal = await prisma.proposal.findUnique({
      where: { id: parsed.proposalId },
      select: { id: true },
    })
    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 })
    }

    // A reply must belong to the same proposal, or a comment tree could be
    // grafted onto an unrelated discussion.
    if (parsed.parentId) {
      const parent = await prisma.comment.findUnique({
        where: { id: parsed.parentId },
        select: { proposalId: true },
      })
      if (!parent || parent.proposalId !== parsed.proposalId) {
        return NextResponse.json({ error: "Unknown parent comment" }, { status: 400 })
      }
    }

    const review = await reviewContent({ description: text, contentType: "comment" })
    if (review.status === "BLOCKED") {
      return NextResponse.json(
        {
          error: "Comentario bloqueado por la revisión de contenido",
          review: {
            status: review.status,
            flags: review.flags,
            suggestions: review.suggestions,
            summary: review.summary,
          },
        },
        { status: 422 }
      )
    }

    const comment = await prisma.comment.create({
      data: {
        body: text,
        parentId: parsed.parentId ?? null,
        userId: user.id,
        proposalId: parsed.proposalId,
      },
      include: COMMENT_INCLUDE,
    })

    try {
      const { updateUserXp, logActivity } = await import("@/lib/db-helpers")
      const { XP_REWARDS } = await import("@/lib/xp")
      await updateUserXp(user.id, XP_REWARDS.COMMENT_POSTED)
      await logActivity(user.id, "COMMENT_POSTED", XP_REWARDS.COMMENT_POSTED, {
        proposalId: parsed.proposalId,
      })
    } catch (err) {
      console.error("[comments] XP/activity failed:", err)
    }

    return NextResponse.json(
      {
        ...serializeComment(comment),
        review: {
          status: review.status,
          score: review.score,
          qualityScore: review.qualityScore,
          flags: review.flags,
          suggestions: review.suggestions,
          summary: review.summary,
          provider: review.provider,
          model: review.model,
          latencyMs: review.latencyMs,
        },
      },
      { status: 201 }
    )
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "A comment cannot be empty." }, { status: 400 })
    }
    return apiError(err)
  }
}
