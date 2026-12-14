// GET /api/law/articles?lawId=CE — the articles of current law that can be
// amended, with their version and how many amendments are open on each.

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiError } from "@/lib/api-error"
import { closeExpiredVotings, ensureLawArticles } from "@/lib/amendments"

export async function GET(request: NextRequest) {
  try {
    await ensureLawArticles()
    await closeExpiredVotings()
    const lawId = request.nextUrl.searchParams.get("lawId") ?? "CE"

    const articles = await prisma.lawArticle.findMany({
      where: { lawId },
      orderBy: { orderIndex: "asc" },
      include: {
        _count: { select: { amendments: { where: { status: { in: ["ABIERTA", "EN_VOTACION"] } } } } },
      },
    })

    return NextResponse.json({
      lawId,
      lawTitle: articles[0]?.lawTitle ?? null,
      boeUrl: articles[0]?.boeUrl ?? null,
      articles: articles.map((a) => ({
        id: a.id,
        number: a.number,
        title: a.title,
        titleGroup: a.titleGroup,
        text: a.text,
        version: a.version,
        openAmendments: a._count.amendments,
        updatedAt: a.updatedAt.toISOString(),
      })),
    })
  } catch (err) {
    return apiError(err)
  }
}
