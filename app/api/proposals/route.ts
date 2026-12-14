// GET  /api/proposals — list proposals
// POST /api/proposals — create one (AI content review runs first)
//
// Backed by Postgres. This route previously read an in-memory mock
// (lib/db.ts), which meant proposals vanished on restart and the platform had
// two disagreeing sources of truth.
//
// It also accepted `authorId` and `authorName` from the request body, so any
// unauthenticated caller could file a proposal under someone else's name. That
// is the same class of defect as the `x-user-id` header bypass already fixed
// in lib/session.ts: identity now comes from the signed session cookie only.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"
import { apiError } from "@/lib/api-error"
import { clientKey, rateLimit } from "@/lib/rate-limit"
import { toCategoryEnum, toCategoryId } from "@/lib/categories"
import { serializeProposal } from "@/lib/proposal-serializer"
import { reviewContent } from "@/lib/ai/index"
import { normalizeBallot } from "@/lib/proposal-ballot"
import { canCreateBorradorDirectly, canCreateProposalDirectly } from "@/lib/reputation"
import type { Prisma, ProposalStage, ProposalStatus } from "@prisma/client"

export const dynamic = "force-dynamic"

const LIST_INCLUDE = {
  author: { select: { id: true, name: true, image: true } },
  _count: { select: { comments: true, votes: true } },
} satisfies Prisma.ProposalInclude

const STAGES: ProposalStage[] = ["IDEA", "BORRADOR", "PROPUESTA", "APROBADA"]

const CREATABLE_STAGES: ProposalStage[] = ["IDEA", "BORRADOR", "PROPUESTA"]

function toStage(value: string | null): ProposalStage | null {
  if (!value) return null
  const upper = value.trim().toUpperCase() as ProposalStage
  return STAGES.includes(upper) ? upper : null
}

// ─── GET ─────────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("q") ?? searchParams.get("search") ?? undefined
    const sort = searchParams.get("sort") ?? "hot"
    const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 50), 1), 100)
    const offset = Math.max(Number(searchParams.get("offset") ?? 0), 0)

    const where: Prisma.ProposalWhereInput = {}

    // An unrecognised filter must return nothing, not everything — silently
    // ignoring it would show the citizen a list that contradicts their filter.
    const rawCategory = searchParams.get("category")
    if (rawCategory) {
      const category = toCategoryEnum(rawCategory)
      if (!category) return NextResponse.json({ proposals: [], total: 0, countByStage: {} })
      where.category = category
    }

    const rawStage = searchParams.get("stage")
    if (rawStage) {
      const stage = toStage(rawStage)
      if (!stage) return NextResponse.json({ proposals: [], total: 0, countByStage: {} })
      where.stage = stage
    }

    const rawStatus = searchParams.get("status")
    if (rawStatus) where.status = rawStatus.toUpperCase() as ProposalStatus

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ]
    }

    // "hot" weighs score by reach, which is not expressible as a Prisma
    // orderBy. Order by score in the database and refine within the page —
    // honest about being an approximation rather than silently ordering by
    // something else entirely.
    const orderBy: Prisma.ProposalOrderByWithRelationInput =
      sort === "new" ? { createdAt: "desc" } : { upvotes: "desc" }

    const [rows, total, byStage, byCategory] = await Promise.all([
      prisma.proposal.findMany({ where, orderBy, skip: offset, take: limit, include: LIST_INCLUDE }),
      prisma.proposal.count({ where }),
      prisma.proposal.groupBy({ by: ["stage"], _count: { _all: true } }),
      prisma.proposal.groupBy({ by: ["category"], _count: { _all: true } }),
    ])

    let proposals = rows.map(serializeProposal)
    if (sort === "hot") {
      proposals = proposals.sort(
        (a, b) => (b.upvotes - b.downvotes) * (b.views + 1) - (a.upvotes - a.downvotes) * (a.views + 1)
      )
    }

    const countByStage: Record<string, number> = {
      idea: 0,
      borrador: 0,
      propuesta: 0,
      aprobada: 0,
    }
    for (const g of byStage) countByStage[g.stage.toLowerCase()] = g._count._all

    // Keyed by the category id the UI uses ("economic-policy"…).
    const countByCategory: Record<string, number> = {}
    for (const g of byCategory) countByCategory[toCategoryId(g.category)] = g._count._all

    return NextResponse.json({
      proposals,
      total,
      countByStage,
      countByCategory,
      limit,
      offset,
      hasMore: offset + proposals.length < total,
    })
  } catch (err) {
    return apiError(err)
  }
}

// ─── POST ────────────────────────────────────────────────────────────

const Body = z.object({
  title: z.string().trim().min(8).max(200),
  description: z.string().trim().min(20).max(10_000),
  legalText: z.string().trim().max(100_000).optional().nullable(),
  originalInput: z.string().trim().max(10_000).optional().nullable(),
  // Any of id / display name / enum; resolved below.
  category: z.string().trim().min(1),
  country: z.string().trim().length(2).optional(),
  stage: z.string().trim().optional(),
  // Votación format from /api/generate-proposal; re-validated below.
  ballot: z.unknown().optional(),
})

export async function POST(request: NextRequest) {
  try {
    // Identity from the session, never from the body.
    const user = await requireUser()
    rateLimit(`proposal-create:${user.id}`, { limit: 10, windowSeconds: 3600 })
    rateLimit(`proposal-create-ip:${clientKey(request)}`, { limit: 30, windowSeconds: 3600 })

    const body = Body.parse(await request.json())

    const category = toCategoryEnum(body.category)
    if (!category) {
      return NextResponse.json(
        { error: `Unknown category "${body.category}".` },
        { status: 400 }
      )
    }

    // The stage comes from the author's reputation, never from the client:
    // a requested stage is honoured only when it is at or below what they've earned.
    const { xp } = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { xp: true } })
    const earned: ProposalStage = canCreateProposalDirectly(xp) ? "PROPUESTA"
      : canCreateBorradorDirectly(xp) ? "BORRADOR"
      : "IDEA"
    const requested = toStage(body.stage ?? null)
    const stage = requested && CREATABLE_STAGES.indexOf(requested) >= 0
      && CREATABLE_STAGES.indexOf(requested) <= CREATABLE_STAGES.indexOf(earned)
      ? requested
      : earned

    // `contentType` is a closed union in lib/ai/provider.ts. Map onto it
    // explicitly so an unexpected stage cannot slip past the reviewer.
    const contentType = (
      { IDEA: "idea", BORRADOR: "borrador", PROPUESTA: "propuesta", APROBADA: "propuesta" } as const
    )[stage]

    const review = await reviewContent({
      title: body.title,
      description: body.description,
      contentType,
    })

    if (review.status === "BLOCKED") {
      return NextResponse.json(
        {
          error: "Contenido bloqueado por la revisión de contenido",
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

    // The server's own review can only make the ethics check stricter.
    const ballotData = normalizeBallot(body.ballot, review.flags)

    const proposal = await prisma.proposal.create({
      data: {
        title: body.title,
        description: body.description,
        legalText: body.legalText ?? null,
        originalInput: body.originalInput ?? null,
        category,
        country: body.country?.toUpperCase() ?? "ES",
        // FLAGGED has no ProposalStatus equivalent; a flagged proposal stays
        // visible as ACTIVE and carries its moderation labels instead.
        status: "ACTIVE",
        stage,
        stageChangedAt: new Date(),
        qualityScore: review.qualityScore ?? null,
        labels: review.flags.map((f) => f.category),
        ...(ballotData && { ballot: ballotData as unknown as Prisma.InputJsonValue }),
        authorId: user.id,
      },
      include: LIST_INCLUDE,
    })

    // XP and the activity feed were never awarded for proposals — the helpers
    // existed but nothing called them.
    try {
      const { updateUserXp, logActivity } = await import("@/lib/db-helpers")
      const { XP_REWARDS } = await import("@/lib/xp")
      await updateUserXp(user.id, XP_REWARDS.PROPOSAL_CREATED)
      await logActivity(user.id, "PROPOSAL_CREATED", XP_REWARDS.PROPOSAL_CREATED, {
        proposalId: proposal.id,
      })
    } catch (err) {
      // Gamification must never cost a citizen their proposal.
      console.error("[proposals] XP/activity failed:", err)
    }

    return NextResponse.json(
      {
        ...serializeProposal(proposal),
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
      return NextResponse.json(
        { error: err.issues[0]?.message ?? "Check the proposal fields." },
        { status: 400 }
      )
    }
    return apiError(err)
  }
}
