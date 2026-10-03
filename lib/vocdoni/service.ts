// Orchestration layer: binds the voting provider to Postgres.
//
// API routes call this, never the provider directly, so that the local mirror
// (VocdoniElection / VocdoniBallot) and the remote process can never drift
// apart silently.

import { prisma } from "@/lib/prisma"
import { getVotingProvider, getVotingStatus } from "./index"
import { currentCensusMemberIds, isCensusEligible, memberNumberFor } from "./census"
import type { ElectionResults } from "./types"

/** The ballot every proposal is decided on. Accept = 0, Reject = 1. */
export const BALLOT_CHOICES = [
  { value: 0, title: "Accept" },
  { value: 1, title: "Reject" },
] as const

/** How long a CSP auth session stays usable before the voter must restart. */
const AUTH_SESSION_TTL_MS = 15 * 60_000

export class VotingError extends Error {
  constructor(
    message: string,
    readonly code:
      | "NOT_ELIGIBLE"
      | "ALREADY_VOTED"
      | "NO_ELECTION"
      | "ELECTION_CLOSED"
      | "NO_SESSION"
      | "PROVIDER_ERROR"
  ) {
    super(message)
    this.name = "VotingError"
  }
}

// ─── Opening an election ─────────────────────────────────────────────

/**
 * Create and publish the voting process that decides a proposal.
 * Idempotent: returns the existing election if one is already open.
 */
export async function openElectionForProposal(
  proposalId: string,
  opts: { startDate: Date; endDate: Date; secretUntilTheEnd?: boolean }
) {
  const existing = await prisma.vocdoniElection.findUnique({ where: { proposalId } })
  if (existing) return existing

  const proposal = await prisma.proposal.findUnique({ where: { id: proposalId } })
  if (!proposal) throw new VotingError(`Proposal ${proposalId} not found`, "NO_ELECTION")

  const provider = getVotingProvider()
  const memberIds = await currentCensusMemberIds()

  const question =
    proposal.legalText && proposal.legalText.length > 0
      ? `Should this proposal be adopted: "${proposal.title}"?`
      : `Do you support "${proposal.title}"?`

  const handle = await provider.createElection({
    proposalId,
    title: proposal.title,
    description: proposal.description,
    question,
    choices: BALLOT_CHOICES.map((c) => ({ ...c })),
    startDate: opts.startDate,
    endDate: opts.endDate,
    // Encrypted until close by default, so a running tally cannot influence
    // citizens who have not yet voted.
    secretUntilTheEnd: opts.secretUntilTheEnd ?? true,
    memberIds,
    meta: { category: proposal.category, country: proposal.country },
  })

  // Persist the draft before publishing: if publish fails we still hold the
  // process id and can retry instead of orphaning a remote process.
  const election = await prisma.vocdoniElection.create({
    data: {
      proposalId,
      mode: handle.mode,
      processId: handle.processId,
      questionId: handle.questionId,
      upstreamId: handle.upstreamId,
      chainId: handle.chainId,
      censusSize: memberIds.length,
      status: "DRAFT",
      startDate: opts.startDate,
      endDate: opts.endDate,
    },
  })

  try {
    const published = await provider.publishElection(handle.processId)
    return await prisma.$transaction(async (tx) => {
      await tx.proposal.update({
        where: { id: proposalId },
        data: { vocdoniProcessId: published.processId },
      })
      return tx.vocdoniElection.update({
        where: { id: election.id },
        data: {
          status: published.status,
          questionId: published.questionId ?? election.questionId,
          upstreamId: published.upstreamId ?? election.upstreamId,
          chainId: published.chainId ?? election.chainId,
          lastError: null,
        },
      })
    })
  } catch (err) {
    return prisma.vocdoniElection.update({
      where: { id: election.id },
      data: {
        status: "FAILED",
        lastError: err instanceof Error ? err.message : String(err),
      },
    })
  }
}

// ─── Voting ──────────────────────────────────────────────────────────

async function requireVotableElection(proposalId: string) {
  const election = await prisma.vocdoniElection.findUnique({ where: { proposalId } })
  if (!election) throw new VotingError("No election is open for this proposal", "NO_ELECTION")
  if (election.status === "UPCOMING") {
    throw new VotingError("Voting has not opened for this proposal yet", "ELECTION_CLOSED")
  }
  if (election.status !== "READY") {
    throw new VotingError(`This election is ${election.status.toLowerCase()}`, "ELECTION_CLOSED")
  }
  if (election.startDate.getTime() > Date.now()) {
    throw new VotingError("Voting has not opened for this proposal yet", "ELECTION_CLOSED")
  }
  if (election.endDate.getTime() < Date.now()) {
    throw new VotingError("Voting has closed for this proposal", "ELECTION_CLOSED")
  }
  return election
}

async function requireEligibleVoter(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { vocdoniMember: true },
  })
  if (!user) throw new VotingError("Unknown user", "NOT_ELIGIBLE")
  if (!isCensusEligible(user.tier, user.isBanned)) {
    throw new VotingError(
      "Casting a binding vote requires a verified identity (government eID).",
      "NOT_ELIGIBLE"
    )
  }
  if (!user.vocdoniMember) {
    throw new VotingError(
      "Your identity is verified but not yet in the census for this season.",
      "NOT_ELIGIBLE"
    )
  }
  return user
}

/**
 * Step 1 of voting — identify the citizen with the CSP and trigger the OTP.
 * Returns whether the caller must collect a code before casting.
 */
export async function startVoteAuth(userId: string, proposalId: string) {
  const election = await requireVotableElection(proposalId)
  const user = await requireEligibleVoter(userId)

  const already = await prisma.vocdoniBallot.findUnique({
    where: { electionId_userId: { electionId: election.id, userId } },
  })
  if (already) throw new VotingError("You have already voted on this proposal", "ALREADY_VOTED")

  const provider = getVotingProvider()
  const challenge = await provider.requestVoteAuth(election.processId, {
    memberNumber: memberNumberFor(userId),
    email: user.email,
  })

  await prisma.vocdoniVoteSession.upsert({
    where: { userId_processId: { userId, processId: election.processId } },
    create: {
      userId,
      processId: election.processId,
      authToken: challenge.authToken,
      verified: !challenge.challengeSent,
      expiresAt: new Date(Date.now() + AUTH_SESSION_TTL_MS),
    },
    update: {
      authToken: challenge.authToken,
      verified: !challenge.challengeSent,
      expiresAt: new Date(Date.now() + AUTH_SESSION_TTL_MS),
    },
  })

  return {
    challengeSent: challenge.challengeSent,
    // Where the code went — never the code, and never the token.
    sentTo: challenge.challengeSent ? maskEmail(user.email) : null,
    mode: provider.mode,
  }
}

/** Step 2 — confirm the emailed OTP. */
export async function confirmVoteAuth(userId: string, proposalId: string, otp: string) {
  const election = await requireVotableElection(proposalId)
  const session = await loadSession(userId, election.processId)

  const provider = getVotingProvider()
  const confirmed = await provider.confirmVoteAuth(election.processId, session.authToken, otp)

  await prisma.vocdoniVoteSession.update({
    where: { id: session.id },
    data: { authToken: confirmed.authToken, verified: true },
  })
  return { verified: true }
}

/** Step 3 — build, sign and relay the ballot. */
export async function castVote(userId: string, proposalId: string, choice: number) {
  const election = await requireVotableElection(proposalId)
  await requireEligibleVoter(userId)

  if (!BALLOT_CHOICES.some((c) => c.value === choice)) {
    throw new VotingError(`Invalid choice ${choice}`, "PROVIDER_ERROR")
  }

  const session = await loadSession(userId, election.processId)
  if (!session.verified) {
    throw new VotingError("Confirm the code sent to your email first", "NO_SESSION")
  }

  const provider = getVotingProvider()

  // Reserve the ballot row first. The unique constraint on
  // (electionId, userId) is what actually makes a double vote impossible —
  // two concurrent requests cannot both get past this point.
  let ballot
  try {
    ballot = await prisma.vocdoniBallot.create({
      data: {
        electionId: election.id,
        userId,
        // Only simulated ballots record the choice; live ballots are secret.
        choice: provider.mode === "SIMULATED" ? choice : null,
        status: "PENDING",
      },
    })
  } catch {
    throw new VotingError("You have already voted on this proposal", "ALREADY_VOTED")
  }

  const electionId = election.upstreamId
  if (!electionId || !election.chainId || !election.questionId) {
    await prisma.vocdoniBallot.update({
      where: { id: ballot.id },
      data: { status: "FAILED", error: "Election is missing its on-chain identifiers" },
    })
    throw new VotingError("This election is not fully published yet", "ELECTION_CLOSED")
  }

  const result = await provider.castVote({
    processId: election.processId,
    // Two different ids, and they are not interchangeable: `questionId`
    // addresses the question over the SaaS API, `electionId` is what the
    // ballot actually signs against on-chain.
    questionId: election.questionId,
    electionId,
    chainId: election.chainId,
    authToken: session.authToken,
    choice,
    secretUntilTheEnd: true,
  })

  // FAILED means nothing was relayed — the CSP refused, or the encryption keys
  // never appeared. The reservation must be released, or the citizen is locked
  // out for good: the next attempt would hit this same row and be told they
  // have already voted, for a ballot that was never cast.
  //
  // RELAYED and CONFIRMED both keep the row. A relayed ballot may still land
  // on-chain, so releasing it would risk a genuine double vote.
  if (result.status === "FAILED") {
    await prisma.vocdoniBallot.delete({ where: { id: ballot.id } })
    // The CSP token is spent either way; force a clean restart.
    await prisma.vocdoniVoteSession.deleteMany({
      where: { userId, processId: election.processId },
    })
    throw new VotingError(
      result.error ?? "Your ballot could not be cast. Please try again.",
      "PROVIDER_ERROR"
    )
  }

  const saved = await prisma.vocdoniBallot.update({
    where: { id: ballot.id },
    data: {
      status: result.status,
      nullifier: result.nullifier,
      jobId: result.jobId,
      error: result.error,
    },
  })

  // The CSP session is single-use by design; drop it so a stale token cannot
  // be replayed.
  await prisma.vocdoniVoteSession.deleteMany({
    where: { userId, processId: election.processId },
  })

  return {
    status: saved.status,
    receipt: saved.nullifier,
    mode: provider.mode,
    verifiable: provider.mode === "LIVE",
  }
}

// ─── Reading ─────────────────────────────────────────────────────────

export async function getProposalResults(proposalId: string): Promise<
  ElectionResults & { mode: string; verifiable: boolean; status: string; endDate: Date }
> {
  const election = await prisma.vocdoniElection.findUnique({ where: { proposalId } })
  if (!election) throw new VotingError("No election for this proposal", "NO_ELECTION")

  const provider = getVotingProvider()
  const results = await provider.getResults(
    election.processId,
    BALLOT_CHOICES.map((c) => ({ ...c }))
  )

  await prisma.vocdoniElection.update({
    where: { id: election.id },
    data: { resultsJson: results as never, resultsSyncedAt: new Date() },
  })

  return {
    ...results,
    mode: election.mode,
    verifiable: election.mode === "LIVE",
    status: election.status,
    endDate: election.endDate,
  }
}

/**
 * What the current user may do on this proposal's ballot.
 *
 * Always returns the same keys. An earlier version returned a narrower object
 * when no election existed, which forced every consumer to narrow before it
 * could read `canVote` — easy to get wrong in a component, and the failure
 * mode is a ballot that renders when it should not.
 */
export interface VoterState {
  hasElection: boolean
  open: boolean
  canVote: boolean
  hasVoted: boolean
  receipt: string | null
  /** SIGN_IN | NEEDS_VERIFICATION | ALREADY_VOTED | CLOSED | NO_ELECTION | null */
  reason: string | null
}

export async function getVoterState(
  userId: string | null,
  proposalId: string
): Promise<VoterState & ReturnType<typeof getVotingStatus>> {
  const status = getVotingStatus()
  const base: VoterState = {
    hasElection: false,
    open: false,
    canVote: false,
    hasVoted: false,
    receipt: null,
    reason: null,
  }

  const election = await prisma.vocdoniElection.findUnique({ where: { proposalId } })
  if (!election) return { ...base, reason: "NO_ELECTION", ...status }

  const open =
    election.status === "READY" &&
    election.startDate.getTime() <= Date.now() &&
    election.endDate.getTime() > Date.now()

  if (!userId) {
    return { ...base, hasElection: true, open, reason: "SIGN_IN", ...status }
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { vocdoniMember: true },
  })
  const ballot = await prisma.vocdoniBallot.findUnique({
    where: { electionId_userId: { electionId: election.id, userId } },
  })

  const eligible = user ? isCensusEligible(user.tier, user.isBanned) && !!user.vocdoniMember : false

  return {
    hasElection: true,
    open,
    canVote: open && eligible && !ballot,
    hasVoted: !!ballot,
    receipt: ballot?.nullifier ?? null,
    reason: !eligible
      ? "NEEDS_VERIFICATION"
      : ballot
        ? "ALREADY_VOTED"
        : !open
          ? "CLOSED"
          : null,
    ...status,
  }
}

// ─── helpers ─────────────────────────────────────────────────────────

async function loadSession(userId: string, processId: string) {
  const session = await prisma.vocdoniVoteSession.findUnique({
    where: { userId_processId: { userId, processId } },
  })
  if (!session) throw new VotingError("Start the voting flow first", "NO_SESSION")
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.vocdoniVoteSession.delete({ where: { id: session.id } })
    throw new VotingError("Your voting session expired — start again", "NO_SESSION")
  }
  return session
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@")
  if (!domain) return "your email"
  const head = local.slice(0, 2)
  return `${head}${"*".repeat(Math.max(local.length - 2, 1))}@${domain}`
}
