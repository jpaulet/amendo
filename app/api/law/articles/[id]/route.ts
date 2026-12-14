// GET /api/law/articles/:id — one article with its full version history
// (who changed what, through which amendment) and its amendments.

import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiError } from "@/lib/api-error"
import { AMENDMENT_INCLUDE, closeExpiredVotings, serializeAmendment } from "@/lib/amendments"

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    await closeExpiredVotings()
    const article = await prisma.lawArticle.findUnique({
      where: { id: params.id },
      include: {
        versions: {
          orderBy: { version: "desc" },
          include: {
            author: { select: { id: true, name: true } },
            amendment: { select: { id: true, title: true, upvotes: true, downvotes: true } },
          },
        },
      },
    })
    if (!article) return NextResponse.json({ error: "Artículo no encontrado" }, { status: 404 })

    const amendments = await prisma.amendment.findMany({
      where: { articleId: article.id },
      orderBy: { createdAt: "desc" },
      include: AMENDMENT_INCLUDE,
    })

    return NextResponse.json({
      id: article.id,
      lawId: article.lawId,
      lawTitle: article.lawTitle,
      boeUrl: article.boeUrl,
      number: article.number,
      title: article.title,
      titleGroup: article.titleGroup,
      text: article.text,
      version: article.version,
      versions: article.versions.map((v) => ({
        version: v.version,
        text: v.text,
        createdAt: v.createdAt.toISOString(),
        author: v.author ? { id: v.author.id, name: v.author.name ?? "Ciudadano/a" } : null,
        amendment: v.amendment,
      })),
      amendments: amendments.map(serializeAmendment),
    })
  } catch (err) {
    return apiError(err)
  }
}
