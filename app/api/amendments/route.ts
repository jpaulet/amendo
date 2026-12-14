// /api/amendments — amendments ("PRs") to articles of current law.
//
// GET  ?status=&articleId=  list
// POST { articleId, title, rationale, proposedText, ballot?, language? }  open one

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import type { AmendmentStatus, Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"
import { apiError } from "@/lib/api-error"
import { clientKey, rateLimit } from "@/lib/rate-limit"
import { reviewContent } from "@/lib/ai/index"
import { normalizeBallot } from "@/lib/proposal-ballot"
import { articleInEnglish } from "@/lib/laws/es/constitucion.en"
import { AMENDMENT_INCLUDE, AmendmentError, closeExpiredVotings, serializeAmendment } from "@/lib/amendments"

const STATUSES = ["ABIERTA", "EN_VOTACION", "APROBADA", "RECHAZADA", "RETIRADA"] as const

export async function GET(request: NextRequest) {
  try {
    await closeExpiredVotings()
    const p = request.nextUrl.searchParams
    const status = p.get("status")
    const where: Prisma.AmendmentWhereInput = {}
    if (status && (STATUSES as readonly string[]).includes(status)) where.status = status as AmendmentStatus
    if (p.get("articleId")) where.articleId = p.get("articleId")!
    const limit = Math.min(Number(p.get("limit")) || 30, 100)

    const amendments = await prisma.amendment.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }],
      take: limit,
      include: AMENDMENT_INCLUDE,
    })
    return NextResponse.json({ amendments: amendments.map(serializeAmendment) })
  } catch (err) {
    return apiError(err)
  }
}

const Body = z.object({
  articleId: z.string().min(1),
  title: z.string().trim().min(8, "El título debe tener al menos 8 caracteres.").max(200),
  rationale: z.string().trim().min(30, "Explica el motivo en al menos 30 caracteres.").max(10_000),
  proposedText: z.string().trim().min(1, "Escribe el nuevo texto del artículo.").max(20_000),
  ballot: z.unknown().optional(),
  language: z.enum(["es", "en"]).default("es"),
})

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    rateLimit(`amendment-create:${user.id}`, { limit: 10, windowSeconds: 3600 })
    rateLimit(`amendment-create-ip:${clientKey(request)}`, { limit: 30, windowSeconds: 3600 })
    const body = Body.parse(await request.json())

    const article = await prisma.lawArticle.findUnique({ where: { id: body.articleId } })
    if (!article) throw new AmendmentError("Artículo no encontrado.", 404, "NOT_FOUND")
    // An English amendment is drafted against the English reference
    // translation; it exists only for the original (v1) text.
    const en = body.language === "en" ? articleInEnglish(article.number, article.version) : null
    if (body.language === "en" && !en) {
      throw new AmendmentError("This article version has no English translation; draft the amendment in Spanish.", 400, "NO_TRANSLATION")
    }
    const baseText = en ? en.text : article.text
    if (body.proposedText === baseText) {
      throw new AmendmentError("El texto propuesto es igual al actual: no hay ningún cambio.", 400, "NO_CHANGE")
    }

    // Same moderation as proposals: discriminatory or violent content is blocked.
    const review = await reviewContent({
      title: body.title,
      description: `${body.rationale}\n\nTexto propuesto:\n${body.proposedText}`,
      contentType: "propuesta",
    })
    if (review.status === "BLOCKED") {
      return NextResponse.json(
        { error: "Contenido bloqueado por la revisión de contenido", review: { flags: review.flags, summary: review.summary } },
        { status: 422 },
      )
    }

    const ballot = normalizeBallot(body.ballot, review.flags)
    const amendment = await prisma.amendment.create({
      data: {
        articleId: article.id,
        authorId: user.id,
        title: body.title,
        rationale: body.rationale,
        proposedText: body.proposedText,
        baseVersion: article.version,
        baseText,
        language: body.language,
        ...(ballot && { ballot: ballot as unknown as Prisma.InputJsonValue }),
      },
      include: AMENDMENT_INCLUDE,
    })
    return NextResponse.json(serializeAmendment(amendment), { status: 201 })
  } catch (err) {
    return apiError(err)
  }
}
