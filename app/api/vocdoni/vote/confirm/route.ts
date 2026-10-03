// POST /api/vocdoni/vote/confirm — step 2, confirm the emailed one-time code.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireUser } from "@/lib/session"
import { confirmVoteAuth } from "@/lib/vocdoni/service"
import { apiError } from "@/lib/api-error"

const Body = z.object({
  proposalId: z.string().min(1),
  // Codes are short numeric strings; bound the input rather than forwarding
  // arbitrary payloads to the CSP.
  code: z.string().trim().min(4).max(12),
})

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    const { proposalId, code } = Body.parse(await request.json())
    return NextResponse.json(await confirmVoteAuth(user.id, proposalId, code))
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Enter the code from your email" }, { status: 400 })
    }
    return apiError(err)
  }
}
