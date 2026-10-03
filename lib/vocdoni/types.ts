// ═══════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Voting layer, domain types
// ═══════════════════════════════════════════════════════════════════
// These types are deliberately provider-agnostic. Nothing above this
// file imports from @vocdoni/* directly, so the platform can run
// against the real SaaS API or the built-in simulator without any
// call site knowing which.

export type VotingMode = "LIVE" | "SIMULATED"

export type ElectionStatus =
  | "DRAFT"
  | "PUBLISHING"
  /** Published on-chain but the voting window has not opened yet. */
  | "UPCOMING"
  | "READY"
  | "PAUSED"
  | "ENDED"
  | "CANCELED"
  | "FAILED"

export type BallotStatus = "PENDING" | "RELAYED" | "CONFIRMED" | "FAILED"

/** A single option on a ballot. `value` is the on-chain choice index. */
export interface ElectionChoice {
  title: string
  value: number
}

export interface CreateElectionInput {
  /** Platform proposal this election decides. */
  proposalId: string
  title: string
  description: string
  /** The question put to citizens, e.g. "Should Spain adopt …?" */
  question: string
  choices: ElectionChoice[]
  startDate: Date
  endDate: Date
  /**
   * Keep the tally encrypted until the election ends. Recommended for
   * binding seasonal votes so early results cannot influence later voters.
   */
  secretUntilTheEnd?: boolean
  /** Platform member ids eligible to vote (the census). */
  memberIds?: string[]
  /** Free-form provenance recorded alongside the process. */
  meta?: Record<string, unknown>
}

/** Everything the platform needs to mirror a process locally. */
export interface ElectionHandle {
  mode: VotingMode
  processId: string
  questionId?: string
  /** On-chain election id (64-hex) — what a vote actually signs against. */
  upstreamId?: string
  /**
   * Vochain chain id for THIS process. Always read from the process itself,
   * never from /info: a process published before a chain migration keeps its
   * own older chain id, and vote signatures are chain-id-bound.
   */
  chainId?: string
  censusId?: string
  censusSize: number
  status: ElectionStatus
  publishJobId?: string
}

/** Result of step 0 of the CSP auth flow. */
export interface VoteAuthChallenge {
  authToken: string
  /** False for auth-only censuses, where step 0 already returns a verified token. */
  challengeSent: boolean
}

export interface VoterEligibility {
  eligible: boolean
  hasVoted: boolean
  reason?: string
}

export interface CastVoteInput {
  processId: string
  /**
   * The question's own id within the process (a Mongo ObjectID), NOT the
   * on-chain election id. The SaaS question routes are keyed on this —
   * `/processes/{processId}/questions/{questionId}` — so passing `electionId`
   * here 404s.
   */
  questionId: string
  /** On-chain election id of the question being voted. What the ballot signs against. */
  electionId: string
  chainId: string
  authToken: string
  choice: number
  secretUntilTheEnd?: boolean
}

export interface CastVoteResult {
  status: BallotStatus
  /** The voter's public, verifiable receipt. */
  nullifier?: string
  jobId?: string
  error?: string
}

export interface ElectionResults {
  processId: string
  totalVotes: number
  /** True once the on-chain tally is final rather than live. */
  finalResults: boolean
  choices: Array<{ value: number; title: string; votes: number }>
  /** Absent while a secretUntilTheEnd election is still encrypted. */
  tallyAvailable: boolean
}

/** A platform user projected into the Vocdoni memberbase. */
export interface CensusMemberInput {
  userId: string
  email: string
  /** Stable, non-reversible per-user identifier used as the CSP auth field. */
  memberNumber: string
  name?: string
}

export interface CensusSyncResult {
  synced: number
  members: Array<{ userId: string; memberId: string; memberNumber: string }>
}
