// GET /api/vocdoni/elections/[proposalId]
// The ballot state for one proposal: results plus what the caller may do.

import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/session"
import { getProposalResults, getVoterState, VotingError } from "@/lib/vocdoni/service"
import { apiError } from "@/lib/api-error"

export const dynamic = "force-dynamic"

export async function GET(_request: Request, { params }: { params: { proposalId: string } }) {
  try {
    const user = await getSessionUser()
    const voter = await getVoterState(user?.id ?? null, params.proposalId)

    if (!voter.hasElection) {
      return NextResponse.json({ hasElection: false, voter }, { status: 200 })
    }

    // Results are best-effort: a voter must still see their own ballot state
    // even if the tally endpoint is briefly unavailable.
    let results = null
    try {
      results = await getProposalResults(params.proposalId)
    } catch (err) {
      if (!(err instanceof VotingError)) throw err
    }

    return NextResponse.json({ hasElection: true, voter, results })
  } catch (err) {
    return apiError(err)
  }
}
