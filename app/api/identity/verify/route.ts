// Identity verification, citizen side.
//
//   GET  — what state am I in, and may I submit?
//   POST — submit a document for verification.
//
// The document reference is hashed the moment it arrives (lib/identity/service)
// and is never persisted, logged or returned.

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireUser } from "@/lib/session"
import { apiError } from "@/lib/api-error"
import { clientKey, rateLimit } from "@/lib/rate-limit"
import { getVerificationState, submitVerification } from "@/lib/identity/service"

export const dynamic = "force-dynamic"

const Body = z.object({
  documentType: z.enum(["DNI", "NIE", "PASSPORT"]),
  // Format only — the value is hashed, never stored or echoed.
  documentReference: z.string().trim().min(5).max(64),
  note: z.string().trim().max(500).optional(),
})

export async function GET() {
  try {
    const user = await requireUser()
    return NextResponse.json(await getVerificationState(user.id))
  } catch (err) {
    return apiError(err)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    // Submitting is cheap for us but a duplicate-document oracle if hammered.
    rateLimit(`identity-verify:${user.id}:${clientKey(request)}`, {
      limit: 5,
      windowSeconds: 3600,
    })

    const body = Body.parse(await request.json())
    const verification = await submitVerification({ userId: user.id, ...body })

    return NextResponse.json(
      {
        id: verification.id,
        status: verification.status,
        submittedAt: verification.createdAt,
      },
      { status: 201 }
    )
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Check the document type and reference." }, { status: 400 })
    }
    return apiError(err)
  }
}
