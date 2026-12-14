// /api/amendments/:id
//
// GET    the amendment, its comments and the caller's vote
// PATCH  { action: "editar" | "rebase" | "abrir_votacion" | "retirar" | "cerrar_votacion", ... }

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser, requireUser } from "@/lib/session"
import { apiError } from "@/lib/api-error"
import { canAct, isInConflict } from "@/lib/amendment-rules"
import { AMENDMENT_INCLUDE, AmendmentError, closeVoting, serializeAmendment } from "@/lib/amendments"
import { clientKey, rateLimit } from "@/lib/rate-limit"
import { reviewContent } from "@/lib/ai/index"

/**
 * Edits must pass the same moderation as creation, or an author could open a
 * harmless amendment and then rewrite it into content the review would block.
 * Returns a 422 response when blocked, null when the text may be saved.
 */
async function moderateEdit(
  current: { title: string; rationale: string; proposedText: string },
  next: { title?: string; rationale?: string; proposedText?: string },
): Promise<NextResponse | null> {
  const title = next.title ?? current.title
  const rationale = next.rationale ?? current.rationale
  const proposedText = next.proposedText ?? current.proposedText
  const review = await reviewContent({
    title,
    description: `${rationale}\n\nTexto propuesto:\n${proposedText}`,
    contentType: "propuesta",
  })
  if (review.status === "BLOCKED") {
    return NextResponse.json(
      { error: "Contenido bloqueado por la revisión de contenido", review: { flags: review.flags, summary: review.summary } },
      { status: 422 },
    )
  }
  return null
}

type Params = { params: { id: string } }

export async function GET(_request: Request, { params }: Params) {
  try {
    await closeVoting(params.id) // no-op unless its deadline has passed
    const amendment = await prisma.amendment.findUnique({ where: { id: params.id }, include: AMENDMENT_INCLUDE })
    if (!amendment) return NextResponse.json({ error: "Enmienda no encontrada" }, { status: 404 })

    const [comments, me] = await Promise.all([
      prisma.amendmentComment.findMany({
        where: { amendmentId: params.id },
        orderBy: { createdAt: "asc" },
        include: { user: { select: { id: true, name: true, image: true } } },
      }),
      getSessionUser(),
    ])
    const myVote = me
      ? await prisma.amendmentVote.findUnique({ where: { userId_amendmentId: { userId: me.id, amendmentId: params.id } } })
      : null

    return NextResponse.json({
      ...serializeAmendment(amendment),
      comments: comments.map((c) => ({
        id: c.id,
        body: c.body,
        parentId: c.parentId,
        createdAt: c.createdAt.toISOString(),
        user: { id: c.user.id, name: c.user.name ?? "Ciudadano/a", image: c.user.image },
      })),
      myVote: myVote?.voteType ?? null,
      permissions: {
        isAuthor: me?.id === amendment.authorId,
        isAdmin: Boolean(me?.isAdmin),
      },
    })
  } catch (err) {
    return apiError(err)
  }
}

const Patch = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("editar"),
    title: z.string().trim().min(8).max(200).optional(),
    rationale: z.string().trim().min(30).max(10_000).optional(),
    proposedText: z.string().trim().min(1).max(20_000).optional(),
  }),
  z.object({ action: z.literal("rebase"), proposedText: z.string().trim().min(1).max(20_000).optional() }),
  z.object({ action: z.literal("abrir_votacion") }),
  z.object({ action: z.literal("retirar") }),
  z.object({ action: z.literal("cerrar_votacion") }),
])

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const user = await requireUser()
    const body = Patch.parse(await request.json())
    const a = await prisma.amendment.findUnique({ where: { id: params.id }, include: { article: true } })
    if (!a) throw new AmendmentError("Enmienda no encontrada.", 404, "NOT_FOUND")
    if (!canAct(body.action, a.status, { isAuthor: a.authorId === user.id, isAdmin: user.isAdmin })) {
      throw new AmendmentError("No puedes hacer eso con esta enmienda en su estado actual.", 403, "NOT_ALLOWED")
    }
    const conflict = isInConflict(a.baseVersion, a.article.version)

    switch (body.action) {
      case "editar": {
        if (conflict) throw new AmendmentError("El artículo ha cambiado: actualiza la enmienda a la versión vigente antes de editarla.", 409, "CONFLICT")
        if (body.title !== undefined || body.rationale !== undefined || body.proposedText !== undefined) {
          rateLimit(`amendment-edit:${user.id}`, { limit: 20, windowSeconds: 3600 })
          rateLimit(`amendment-edit-ip:${clientKey(request)}`, { limit: 40, windowSeconds: 3600 })
          const blocked = await moderateEdit(a, body)
          if (blocked) return blocked
        }
        await prisma.amendment.update({
          where: { id: a.id },
          data: { title: body.title, rationale: body.rationale, proposedText: body.proposedText },
        })
        break
      }
      case "rebase": {
        // Move the amendment onto the current text. The author may resubmit
        // their wording adjusted to the new version.
        if (body.proposedText) {
          rateLimit(`amendment-edit:${user.id}`, { limit: 20, windowSeconds: 3600 })
          rateLimit(`amendment-edit-ip:${clientKey(request)}`, { limit: 40, windowSeconds: 3600 })
          const blocked = await moderateEdit(a, { proposedText: body.proposedText })
          if (blocked) return blocked
        }
        await prisma.amendment.update({
          where: { id: a.id },
          data: {
            baseVersion: a.article.version,
            baseText: a.article.text,
            ...(body.proposedText && { proposedText: body.proposedText }),
          },
        })
        break
      }
      case "abrir_votacion": {
        if (conflict) throw new AmendmentError("El artículo ha cambiado desde que se redactó: actualízala antes de votar.", 409, "CONFLICT")
        if (a.proposedText === a.article.text) throw new AmendmentError("No hay cambios que votar.", 400, "NO_CHANGE")
        await prisma.amendment.update({ where: { id: a.id }, data: { status: "EN_VOTACION", votingOpenedAt: new Date() } })
        break
      }
      case "retirar":
        await prisma.amendment.update({ where: { id: a.id }, data: { status: "RETIRADA", closedAt: new Date() } })
        break
      case "cerrar_votacion":
        await closeVoting(a.id, true)
        break
    }

    const updated = await prisma.amendment.findUnique({ where: { id: a.id }, include: AMENDMENT_INCLUDE })
    return NextResponse.json(serializeAmendment(updated!))
  } catch (err) {
    return apiError(err)
  }
}
