// POST /api/vocdoni/vote/start — step 1 of casting a ballot.
//
// Identifies the citizen against the Vocdoni CSP and triggers the one-time
// code sent to their registered email. Returns whether a code is expected;
// in simulated mode there is none and the client skips straight to /cast.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireUser } from "@/lib/session"
import { startVoteAuth } from "@/lib/vocdoni/service"
import { apiError } from "@/lib/api-error"
import { clientKey, rateLimit } from "@/lib/rate-limit"

const Body = z.object({ proposalId: z.string().min(1) })

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    // Each call emails a one-time code. Unbounded, this is a mail amplifier
    // pointed at a citizen's own inbox.
    rateLimit(`vote-start:${user.id}`, { limit: 5, windowSeconds: 900 })
    rateLimit(`vote-start-ip:${clientKey(request)}`, { limit: 30, windowSeconds: 900 })

    const { proposalId } = Body.parse(await request.json())
    return NextResponse.json(await startVoteAuth(user.id, proposalId))
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }
    return apiError(err)
  }
}
