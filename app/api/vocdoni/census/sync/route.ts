// POST /api/vocdoni/census/sync — enrol newly verified citizens in the census.
// Admin only. Idempotent, so it is safe to run on a schedule.

import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/session"
import { syncEligibleCitizens } from "@/lib/vocdoni/census"
import { getVotingProvider } from "@/lib/vocdoni"
import { apiError } from "@/lib/api-error"

export async function POST() {
  try {
    await requireAdmin()
    const result = await syncEligibleCitizens()
    return NextResponse.json({ ...result, mode: getVotingProvider().mode })
  } catch (err) {
    return apiError(err)
  }
}
