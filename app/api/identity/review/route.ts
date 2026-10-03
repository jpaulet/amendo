// Identity verification, reviewer side. Administrators only.
//
//   GET  — the pending queue, oldest first.
//   POST — approve or reject one submission.
//
// Approving raises the citizen to VERIFIED. It does NOT enrol them in the
// census: that is a separate, deliberate admin action, because enrolment is
// scoped to a season.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAdmin } from "@/lib/session"
import { apiError } from "@/lib/api-error"
import {
  approveVerification,
  listPendingVerifications,
  rejectVerification,
} from "@/lib/identity/service"

export const dynamic = "force-dynamic"

const Body = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("APPROVE"), verificationId: z.string().min(1) }),
  z.object({
    decision: z.literal("REJECT"),
    verificationId: z.string().min(1),
    // A rejection a citizen cannot understand is a rejection they cannot fix.
    reason: z.string().trim().min(3).max(500),
  }),
])

export async function GET() {
  try {
    await requireAdmin()
    const pending = await listPendingVerifications()
    return NextResponse.json({ pending, count: pending.length })
  } catch (err) {
    return apiError(err)
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin()
    const body = Body.parse(await request.json())

    const result =
      body.decision === "APPROVE"
        ? await approveVerification(body.verificationId, { reviewedBy: admin.id })
        : await rejectVerification(body.verificationId, body.reason, { reviewedBy: admin.id })

    return NextResponse.json({ id: result.id, status: result.status })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "A rejection needs a reason." }, { status: 400 })
    }
    return apiError(err)
  }
}
