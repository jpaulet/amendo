// POST /api/amendments/:id/comments { body, parentId? } — debate on an amendment.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"
import { apiError } from "@/lib/api-error"
import { rateLimit } from "@/lib/rate-limit"
import { preScreenContent } from "@/lib/content-moderation"
import { AmendmentError } from "@/lib/amendments"

const Body = z.object({
  body: z.string().trim().min(2, "El comentario está vacío.").max(5_000),
  parentId: z.string().min(1).optional(),
})

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser()
    rateLimit(`amendment-comment:${user.id}`, { limit: 30, windowSeconds: 600 })
    const { body, parentId } = Body.parse(await request.json())

    const amendment = await prisma.amendment.findUnique({ where: { id: params.id }, select: { id: true } })
    if (!amendment) throw new AmendmentError("Enmienda no encontrada.", 404, "NOT_FOUND")
    if (parentId) {
      const parent = await prisma.amendmentComment.findUnique({ where: { id: parentId }, select: { amendmentId: true } })
      if (parent?.amendmentId !== params.id) throw new AmendmentError("Comentario no encontrado.", 404, "NOT_FOUND")
    }

    // Fast local filter only: comments must not wait on an AI round-trip.
    const screen = preScreenContent(body)
    if (screen.status === "BLOCKED") {
      return NextResponse.json({ error: screen.authorMessage ?? "Comentario bloqueado por la moderación." }, { status: 422 })
    }

    const c = await prisma.amendmentComment.create({
      data: { body, parentId, amendmentId: params.id, userId: user.id },
      include: { user: { select: { id: true, name: true, image: true } } },
    })
    return NextResponse.json(
      {
        id: c.id,
        body: c.body,
        parentId: c.parentId,
        createdAt: c.createdAt.toISOString(),
        user: { id: c.user.id, name: c.user.name ?? "Ciudadano/a", image: c.user.image },
      },
      { status: 201 },
    )
  } catch (err) {
    return apiError(err)
  }
}
