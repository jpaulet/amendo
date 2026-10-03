// Postgres-only fallback used when no Vocdoni credentials are configured.
//
// This exists so the platform is fully runnable — and demoable — without a
// Vocdoni account. It is NOT a pretend blockchain: it produces no on-chain
// proof, and every value it returns is derived deterministically from real
// database rows rather than invented. The previous implementation of this file
// returned `Math.random()` vote tallies, which made the UI display fabricated
// democratic results; that is precisely what this replaces.
//
// Callers must surface `mode === "SIMULATED"` in the UI. See
// GET /api/vocdoni/status.

import { createHash, randomUUID } from "node:crypto"
import { prisma } from "@/lib/prisma"
import type {
  CastVoteInput,
  CastVoteResult,
  CensusMemberInput,
  CensusSyncResult,
  CreateElectionInput,
  ElectionHandle,
  ElectionResults,
  VoteAuthChallenge,
  VoterEligibility,
  VotingMode,
} from "./types"
import type { VotingProvider } from "./provider"

/** Deterministic stand-in for an on-chain id. */
function pseudoId(...parts: string[]): string {
  return createHash("sha256").update(parts.join(":")).digest("hex")
}

export class SimulatedVotingProvider implements VotingProvider {
  readonly mode: VotingMode = "SIMULATED"

  async createElection(input: CreateElectionInput): Promise<ElectionHandle> {
    const processId = `sim_${pseudoId(input.proposalId).slice(0, 24)}`
    return {
      mode: this.mode,
      processId,
      questionId: pseudoId(processId, "q0").slice(0, 24),
      upstreamId: pseudoId(processId, "upstream"),
      chainId: "simulated-local",
      censusSize: input.memberIds?.length ?? 0,
      status: "DRAFT",
    }
  }

  async publishElection(processId: string): Promise<ElectionHandle> {
    const row = await prisma.vocdoniElection.findUnique({ where: { processId } })
    return {
      mode: this.mode,
      processId,
      questionId: row?.questionId ?? undefined,
      upstreamId: row?.upstreamId ?? undefined,
      chainId: row?.chainId ?? "simulated-local",
      censusSize: row?.censusSize ?? 0,
      status: "READY",
    }
  }

  async getElection(processId: string): Promise<ElectionHandle> {
    const row = await prisma.vocdoniElection.findUnique({ where: { processId } })
    if (!row) throw new Error(`Unknown simulated process ${processId}`)
    return {
      mode: this.mode,
      processId,
      questionId: row.questionId ?? undefined,
      upstreamId: row.upstreamId ?? undefined,
      chainId: row.chainId ?? "simulated-local",
      censusSize: row.censusSize,
      status: row.status as ElectionHandle["status"],
    }
  }

  // In simulated mode there is no CSP, so the "token" is just an opaque handle
  // and no OTP is sent. `challengeSent: false` tells the UI to skip the OTP
  // step entirely rather than prompt for a code that will never arrive.
  async requestVoteAuth(
    processId: string,
    member: { memberNumber: string; email: string }
  ): Promise<VoteAuthChallenge> {
    return {
      authToken: `sim_${pseudoId(processId, member.memberNumber)}`,
      challengeSent: false,
    }
  }

  async confirmVoteAuth(_processId: string, authToken: string): Promise<VoteAuthChallenge> {
    return { authToken, challengeSent: false }
  }

  async checkEligibility(
    processId: string,
    _authToken: string,
    _questionId?: string
  ): Promise<VoterEligibility> {
    const election = await prisma.vocdoniElection.findUnique({ where: { processId } })
    if (!election) return { eligible: false, hasVoted: false, reason: "Unknown election" }
    return { eligible: election.status === "READY", hasVoted: false }
  }

  async castVote(input: CastVoteInput): Promise<CastVoteResult> {
    // A receipt shaped like a nullifier so downstream code paths are identical,
    // but derived — never random — and never presented as on-chain proof.
    return {
      status: "CONFIRMED",
      nullifier: `sim_${pseudoId(input.processId, input.authToken, String(input.choice))}`,
      jobId: `simjob_${randomUUID()}`,
    }
  }

  async getResults(
    processId: string,
    choices: Array<{ value: number; title: string }>
  ): Promise<ElectionResults> {
    const election = await prisma.vocdoniElection.findUnique({ where: { processId } })
    if (!election) {
      return { processId, totalVotes: 0, finalResults: false, choices: choices.map((c) => ({ ...c, votes: 0 })), tallyAvailable: false }
    }

    // Real counts from real ballot rows.
    const grouped = await prisma.vocdoniBallot.groupBy({
      by: ["choice"],
      where: { electionId: election.id, status: "CONFIRMED" },
      _count: { _all: true },
    })
    const counts = new Map(grouped.map((g) => [g.choice ?? -1, g._count._all]))
    const totalVotes = grouped.reduce((sum, g) => sum + g._count._all, 0)

    return {
      processId,
      totalVotes,
      finalResults: election.status === "ENDED",
      choices: choices.map((c) => ({ ...c, votes: counts.get(c.value) ?? 0 })),
      tallyAvailable: true,
    }
  }

  async syncCensusMembers(members: CensusMemberInput[]): Promise<CensusSyncResult> {
    return {
      synced: members.length,
      members: members.map((m) => ({
        userId: m.userId,
        memberNumber: m.memberNumber,
        memberId: `simmember_${pseudoId(m.userId).slice(0, 16)}`,
      })),
    }
  }
}
