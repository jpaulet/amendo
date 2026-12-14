// POST /api/amendments/:id/vote { voteType: "UP" | "DOWN" }
// One person, one vote. Casting the same vote again retracts it; casting the
// other one changes it. Only while the amendment is in voting.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"
import { apiError } from "@/lib/api-error"
import { AmendmentError } from "@/lib/amendments"

const Body = z.object({ voteType: z.enum(["UP", "DOWN"]) })

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser()
    const { voteType } = Body.parse(await request.json())

    const result = await prisma.$transaction(async (tx) => {
      const a = await tx.amendment.findUnique({ where: { id: params.id }, select: { status: true, votingOpenedAt: true } })
      if (!a) throw new AmendmentError("Enmienda no encontrada.", 404, "NOT_FOUND")
      if (a.status !== "EN_VOTACION") throw new AmendmentError("Esta enmienda no está en votación.", 409, "NOT_VOTING")

      const existing = await tx.amendmentVote.findUnique({
        where: { userId_amendmentId: { userId: user.id, amendmentId: params.id } },
      })
      const counter = (t: "UP" | "DOWN", by: number) => (t === "UP" ? { upvotes: { increment: by } } : { downvotes: { increment: by } })

      if (existing?.voteType === voteType) {
        await tx.amendmentVote.delete({ where: { id: existing.id } })
        await tx.amendment.update({ where: { id: params.id }, data: counter(voteType, -1) })
        return null
      }
      if (existing) {
        await tx.amendmentVote.update({ where: { id: existing.id }, data: { voteType } })
        await tx.amendment.update({ where: { id: params.id }, data: { ...counter(voteType, 1), ...counter(existing.voteType, -1) } })
        return voteType
      }
      await tx.amendmentVote.create({ data: { userId: user.id, amendmentId: params.id, voteType } })
      await tx.amendment.update({ where: { id: params.id }, data: counter(voteType, 1) })
      return voteType
    })

    const counts = await prisma.amendment.findUnique({ where: { id: params.id }, select: { upvotes: true, downvotes: true } })
    return NextResponse.json({ myVote: result, ...counts })
  } catch (err) {
    return apiError(err)
  }
}
