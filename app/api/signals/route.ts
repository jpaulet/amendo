import { NextRequest, NextResponse } from "next/server"
import { reviewContent } from "@/lib/ai/index"
import { getSessionUser } from "@/lib/session"

// Mock signals for when DB is not configured
const MOCK_SIGNALS = [
  { id: "s1", text: "Trials take too long. Justice delayed is justice denied.", supports: 127, category: "JUSTICE", status: "ACTIVE", createdAt: "2026-03-01", author: "Anonymous Citizen" },
  { id: "s2", text: "Rent is unaffordable in my city. We need rent control.", supports: 89, category: "ECONOMIC_POLICY", status: "IDEA", createdAt: "2026-02-28", author: "Anonymous Citizen" },
  { id: "s3", text: "Public schools need better funding. Teachers deserve fair pay.", supports: 203, category: "EDUCATION", status: "IDEA", createdAt: "2026-02-25", author: "Anonymous Citizen" },
  { id: "s4", text: "I can't see a doctor without waiting months.", supports: 67, category: "HEALTHCARE", status: "ACTIVE", createdAt: "2026-03-04", author: "Anonymous Citizen" },
  { id: "s5", text: "My data is being sold without my consent.", supports: 341, category: "DIGITAL_RIGHTS", status: "PROPOSAL", createdAt: "2026-02-20", author: "Anonymous Citizen" },
  { id: "s6", text: "Climate policy is all talk and no action.", supports: 156, category: "ENVIRONMENT", status: "IDEA", createdAt: "2026-02-27", author: "Anonymous Citizen" },
  { id: "s7", text: "Politicians should not be able to serve more than two terms.", supports: 412, category: "GOVERNANCE", status: "PROPOSAL", createdAt: "2026-02-15", author: "Anonymous Citizen" },
  { id: "s8", text: "Public transport should be free for everyone under 25.", supports: 34, category: "ECONOMIC_POLICY", status: "ACTIVE", createdAt: "2026-03-07", author: "Anonymous Citizen" },
]

// GET /api/signals — List signals
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const category = searchParams.get("category")
  const sort = searchParams.get("sort") || "recent"

  if (!process.env.DATABASE_URL) {
    let signals = [...MOCK_SIGNALS]
    if (status) signals = signals.filter((s) => s.status === status)
    if (category) signals = signals.filter((s) => s.category === category)
    if (sort === "hot") signals.sort((a, b) => b.supports - a.supports)
    return NextResponse.json({ signals, total: signals.length })
  }

  const { default: prisma } = await import("@/lib/prisma")

  const where: Record<string, unknown> = {}
  if (status) where.status = status
  if (category) where.category = category

  const orderBy = sort === "hot" ? { supports: "desc" as const } : { createdAt: "desc" as const }

  const signals = await prisma.signal.findMany({
    where,
    orderBy,
    take: 50,
    include: {
      author: { select: { name: true, image: true } },
      _count: { select: { signalSupports: true } },
    },
  })

  return NextResponse.json({ signals, total: signals.length })
}

// POST /api/signals — Create a new signal
export async function POST(request: NextRequest) {
  const userId = (await getSessionUser())?.id ?? null
  if (!userId) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const body = await request.json()
  const { text, category } = body

  if (!text || text.length > 280) {
    return NextResponse.json({ error: "Signal must be 1-280 characters" }, { status: 400 })
  }

  // Run AI content review on signal
  const review = await reviewContent({
    description: text,
    contentType: "signal",
  })

  if (review.status === "BLOCKED") {
    return NextResponse.json({
      error: "Señal bloqueada por la revisión de contenido",
      review: {
        status: review.status,
        flags: review.flags,
        suggestions: review.suggestions,
        summary: review.summary,
      },
    }, { status: 422 })
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      signal: { id: "mock-new", text, category, supports: 0, status: review.status === "FLAGGED" ? "FLAGGED" : "ACTIVE", createdAt: new Date().toISOString() },
      review: { status: review.status, score: review.score, flags: review.flags, suggestions: review.suggestions, provider: review.provider, latencyMs: review.latencyMs },
    })
  }

  const { default: prisma } = await import("@/lib/prisma")

  const signal = await prisma.signal.create({
    data: {
      text,
      category: category || null,
      authorId: userId,
    },
  })

  return NextResponse.json({
    signal,
    review: { status: review.status, score: review.score, flags: review.flags, suggestions: review.suggestions, provider: review.provider, latencyMs: review.latencyMs },
  }, { status: 201 })
}
