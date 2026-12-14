// One shape for a proposal, everywhere it crosses the API boundary.
//
// The database stores `category` as an enum and comment counts as a relation
// aggregate, while the client filters and sorts on a Spanish display name and
// a flat `comments` number. Rather than leak either representation into the
// other, every route serialises through here.
//
// This used to be moot because the routes read an in-memory mock that happened
// to store display names. Two stores with two shapes is how the platform's
// earlier integrity defects went unnoticed, so the mock is gone and this is
// the single translation point.

import { toCategoryId, toCategoryName } from "@/lib/categories"

/** The subset of a Prisma proposal row this serialiser needs. */
import { normalizeBallot, type ProposalBallot } from "@/lib/proposal-ballot"

export interface ProposalRow {
  id: string
  title: string
  description: string
  legalText: string | null
  originalInput: string | null
  category: string
  country: string
  status: string
  stage: string
  stageChangedAt: Date
  qualityScore: number | null
  labels: string[]
  ballot?: unknown
  upvotes: number
  downvotes: number
  views: number
  vocdoniProcessId: string | null
  authorId: string
  createdAt: Date
  updatedAt: Date
  author?: { id: string; name: string | null; image: string | null } | null
  _count?: { comments?: number; votes?: number } | null
}

export interface SerializedProposal {
  id: string
  title: string
  description: string
  legalText: string | null
  originalInput: string | null
  /** Display name, e.g. "Política Económica" — what the client filters on. */
  category: string
  /** Stable identifier, e.g. "economic-policy" — what URLs use. */
  categoryId: string
  country: string
  status: string
  stage: string
  stageChangedAt: string
  qualityScore: number | null
  labels: string[]
  ballot: ProposalBallot | null
  upvotes: number
  downvotes: number
  views: number
  vocdoniProcessId: string | null
  authorId: string
  /** Display name of the author. Never their email. */
  author: string
  authorName: string
  authorImage: string | null
  /** Flat count — the client sorts on it directly. */
  comments: number
  createdAt: string
  updatedAt: string
}

export function serializeProposal(row: ProposalRow): SerializedProposal {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    legalText: row.legalText,
    originalInput: row.originalInput,
    category: toCategoryName(row.category),
    categoryId: toCategoryId(row.category),
    country: row.country,
    status: row.status,
    stage: row.stage.toLowerCase(),
    stageChangedAt: row.stageChangedAt.toISOString(),
    qualityScore: row.qualityScore,
    labels: row.labels,
    ballot: normalizeBallot(row.ballot),
    upvotes: row.upvotes,
    downvotes: row.downvotes,
    views: row.views,
    vocdoniProcessId: row.vocdoniProcessId,
    authorId: row.authorId,
    author: row.author?.name ?? "Ciudadano Anónimo",
    authorName: row.author?.name ?? "Ciudadano Anónimo",
    authorImage: row.author?.image ?? null,
    comments: row._count?.comments ?? 0,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

/** The subset of a Prisma comment row the client renders. */
export interface CommentRow {
  id: string
  body: string
  upvotes: number
  parentId: string | null
  createdAt: Date
  user?: { id: string; name: string | null; image: string | null } | null
}

/**
 * Comments reach the client as `{ author, text, time }`.
 *
 * The proposal page has always rendered those field names while the API
 * returned `{ userName, body, createdAt }` — so every real comment was
 * discarded and only the hardcoded demo ones appeared. Both shapes are emitted
 * here: the client's names, plus the raw ones for anything reading them.
 */
export function serializeComment(row: CommentRow) {
  return {
    id: row.id,
    author: row.user?.name ?? "Ciudadano Anónimo",
    authorId: row.user?.id ?? null,
    authorImage: row.user?.image ?? null,
    text: row.body,
    body: row.body,
    time: row.createdAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    upvotes: row.upvotes,
    parentId: row.parentId,
  }
}
