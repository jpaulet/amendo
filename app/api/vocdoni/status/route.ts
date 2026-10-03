// GET /api/vocdoni/status — is this deployment casting real votes?
//
// Deliberately public and unauthenticated: any citizen must be able to check
// whether the ballots they see are blockchain-backed or a demonstration.

import { NextResponse } from "next/server"
import { getVotingStatus } from "@/lib/vocdoni"

export const dynamic = "force-dynamic"

export async function GET() {
  return NextResponse.json(getVotingStatus())
}
