// POST /api/vocdoni/elections — open the ballot for a proposal. Admin only.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAdmin } from "@/lib/session"
import { openElectionForProposal } from "@/lib/vocdoni/service"
import { apiError } from "@/lib/api-error"

const Body = z.object({
  proposalId: z.string().min(1),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  secretUntilTheEnd: z.boolean().optional(),
})

/** Default ballot window when the caller does not specify one: 14 days. */
const DEFAULT_WINDOW_MS = 14 * 24 * 60 * 60 * 1000

export async function POST(request: NextRequest) {
  try {
    await requireAdmin()
    const body = Body.parse(await request.json())

    const startDate = body.startDate ?? new Date()
    const endDate = body.endDate ?? new Date(startDate.getTime() + DEFAULT_WINDOW_MS)

    if (endDate <= startDate) {
      return NextResponse.json({ error: "endDate must be after startDate" }, { status: 400 })
    }

    const election = await openElectionForProposal(body.proposalId, {
      startDate,
      endDate,
      secretUntilTheEnd: body.secretUntilTheEnd,
    })

    return NextResponse.json(
      {
        processId: election.processId,
        mode: election.mode,
        status: election.status,
        censusSize: election.censusSize,
        startDate: election.startDate,
        endDate: election.endDate,
        error: election.lastError,
      },
      { status: election.status === "FAILED" ? 502 : 201 }
    )
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request", issues: err.issues }, { status: 400 })
    }
    return apiError(err)
  }
}
