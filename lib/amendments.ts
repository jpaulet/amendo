// ============================================================
// Amendments service — database operations for amendments ("PRs") to
// articles of current law. Rules live in lib/amendment-rules.ts.
// ============================================================

import type { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import {
  CONSTITUTION_ARTICLES, CONSTITUTION_BOE_URL, CONSTITUTION_LAW_ID, CONSTITUTION_TITLE,
} from "@/lib/laws/es/constitucion"
import { DEFAULT_QUORUM, VOTING_DAYS, decideOutcome, isInConflict, votingDeadline } from "@/lib/amendment-rules"

export class AmendmentError extends Error {
  constructor(message: string, readonly status: number, readonly code: string) {
    super(message)
    this.name = "AmendmentError"
  }
}

const quorum = () => Number(process.env.AMENDMENT_QUORUM) || DEFAULT_QUORUM

// ─── Corpus ─────────────────────────────────────────────────────────

/**
 * Loads the initial articles the first time they are needed. Idempotent:
 * existing articles (and their history) are never touched.
 */
export async function ensureLawArticles(): Promise<void> {
  const count = await prisma.lawArticle.count({ where: { lawId: CONSTITUTION_LAW_ID } })
  if (count >= CONSTITUTION_ARTICLES.length) return
  for (const [i, a] of CONSTITUTION_ARTICLES.entries()) {
    const exists = await prisma.lawArticle.findUnique({
      where: { lawId_number: { lawId: CONSTITUTION_LAW_ID, number: a.number } },
      select: { id: true },
    })
    if (exists) continue
    await prisma.lawArticle.create({
      data: {
        lawId: CONSTITUTION_LAW_ID,
        lawTitle: CONSTITUTION_TITLE,
        boeUrl: CONSTITUTION_BOE_URL,
        number: a.number,
        title: a.title,
        titleGroup: a.titleGroup,
        text: a.text,
        orderIndex: i,
        version: 1,
        versions: { create: { version: 1, text: a.text } },
      },
    })
  }
}

// ─── Serialization ──────────────────────────────────────────────────

const AUTHOR = { select: { id: true, name: true, image: true } } as const

export const AMENDMENT_INCLUDE = {
  author: AUTHOR,
  article: { select: { id: true, lawId: true, lawTitle: true, number: true, title: true, text: true, version: true } },
  _count: { select: { comments: true } },
} satisfies Prisma.AmendmentInclude

type AmendmentRow = Prisma.AmendmentGetPayload<{ include: typeof AMENDMENT_INCLUDE }>

export function serializeAmendment(a: AmendmentRow) {
  return {
    id: a.id,
    title: a.title,
    rationale: a.rationale,
    proposedText: a.proposedText,
    baseText: a.baseText,
    baseVersion: a.baseVersion,
    language: a.language,
    ballot: a.ballot,
    status: a.status,
    upvotes: a.upvotes,
    downvotes: a.downvotes,
    votingOpenedAt: a.votingOpenedAt?.toISOString() ?? null,
    votingEndsAt: a.votingOpenedAt ? votingDeadline(a.votingOpenedAt).toISOString() : null,
    closedAt: a.closedAt?.toISOString() ?? null,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
    commentCount: a._count.comments,
    author: { id: a.author.id, name: a.author.name ?? "Ciudadano/a", image: a.author.image },
    article: {
      id: a.article.id,
      lawId: a.article.lawId,
      lawTitle: a.article.lawTitle,
      number: a.article.number,
      title: a.article.title,
      currentText: a.article.text,
      currentVersion: a.article.version,
    },
    conflict: (a.status === "ABIERTA" || a.status === "EN_VOTACION") && isInConflict(a.baseVersion, a.article.version),
    quorum: quorum(),
  }
}

// ─── Voting lifecycle ───────────────────────────────────────────────

/**
 * Closes an amendment whose voting period has ended (or, with `force`, now).
 * Approval merges it: a new article version is written and any other
 * amendment voting on the same article goes back to debate, because what its
 * voters saw is no longer the text it would change.
 */
export async function closeVoting(amendmentId: string, force = false): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const a = await tx.amendment.findUnique({ where: { id: amendmentId }, include: { article: true } })
    if (!a || a.status !== "EN_VOTACION" || !a.votingOpenedAt) return
    if (!force && votingDeadline(a.votingOpenedAt) > new Date()) return

    const outcome = decideOutcome(a.upvotes, a.downvotes, a.article.lawId, quorum())
    if (outcome.result === "RECHAZADA" || isInConflict(a.baseVersion, a.article.version)) {
      await tx.amendment.update({ where: { id: a.id }, data: { status: "RECHAZADA", closedAt: new Date() } })
      return
    }

    // Only Spanish amendments can be merged: the article text is the official
    // Spanish wording, and an English amendment is written against a reference
    // translation. It is approved, but the merge waits for a Spanish legal text.
    if (a.language !== "es") {
      await tx.amendment.update({ where: { id: a.id }, data: { status: "APROBADA", closedAt: new Date() } })
      return
    }

    const version = a.article.version + 1
    await tx.lawArticleVersion.create({
      data: { articleId: a.articleId, version, text: a.proposedText, amendmentId: a.id, authorId: a.authorId },
    })
    await tx.lawArticle.update({ where: { id: a.articleId }, data: { text: a.proposedText, version } })
    await tx.amendment.update({ where: { id: a.id }, data: { status: "APROBADA", closedAt: new Date() } })

    const stale = await tx.amendment.findMany({
      where: { articleId: a.articleId, status: "EN_VOTACION", id: { not: a.id } },
      select: { id: true },
    })
    for (const s of stale) {
      await tx.amendmentVote.deleteMany({ where: { amendmentId: s.id } })
      await tx.amendment.update({
        where: { id: s.id },
        data: { status: "ABIERTA", upvotes: 0, downvotes: 0, votingOpenedAt: null },
      })
    }
  })
}

/** Closes every amendment whose deadline has passed. Cheap; call on reads. */
export async function closeExpiredVotings(): Promise<void> {
  const cutoff = new Date(Date.now() - VOTING_DAYS * 24 * 60 * 60 * 1000)
  const due = await prisma.amendment.findMany({
    where: { status: "EN_VOTACION", votingOpenedAt: { lte: cutoff } },
    select: { id: true },
  })
  for (const d of due) await closeVoting(d.id)
}
