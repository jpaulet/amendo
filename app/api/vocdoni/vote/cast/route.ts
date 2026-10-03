// POST /api/vocdoni/vote/cast — step 3, cast the ballot.
//
// Returns the voter's receipt (the on-chain nullifier) so they can verify
// independently that their vote was counted. `verifiable: false` means this
// deployment is running in demonstration mode.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireUser } from "@/lib/session"
import { BALLOT_CHOICES, castVote } from "@/lib/vocdoni/service"
import { apiError } from "@/lib/api-error"

const Body = z.object({
  proposalId: z.string().min(1),
  choice: z.number().int().refine(
    (v) => BALLOT_CHOICES.some((c) => c.value === v),
    { message: "Unknown ballot choice" }
  ),
})

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    const { proposalId, choice } = Body.parse(await request.json())
    return NextResponse.json(await castVote(user.id, proposalId, choice))
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid ballot" }, { status: 400 })
    }
    return apiError(err)
  }
}
