// The contract every voting backend satisfies.
//
// Two implementations exist: `LiveVotingProvider` (real Vocdoni SaaS API) and
// `SimulatedVotingProvider` (Postgres-only fallback). Route handlers depend on
// this interface only, so switching between them is a configuration change
// rather than a code change.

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

export interface VotingProvider {
  readonly mode: VotingMode

  /** Create the process (draft) that will decide a proposal. */
  createElection(input: CreateElectionInput): Promise<ElectionHandle>

  /** Publish the draft on-chain and wait for it to become votable. */
  publishElection(processId: string): Promise<ElectionHandle>

  /** Re-read a process so local mirrors can be refreshed. */
  getElection(processId: string): Promise<ElectionHandle>

  /**
   * CSP auth step 0 — identify the voter and, for 2FA censuses, trigger the
   * OTP challenge sent to their registered email.
   */
  requestVoteAuth(processId: string, member: { memberNumber: string; email: string }): Promise<VoteAuthChallenge>

  /** CSP auth step 1 — confirm the OTP and obtain a verified token. */
  confirmVoteAuth(processId: string, authToken: string, otp: string): Promise<VoteAuthChallenge>

  /**
   * Whether this voter may cast, and whether they already have.
   * `questionId` selects the question within the process; omitted, the first
   * question is used.
   */
  checkEligibility(
    processId: string,
    authToken: string,
    questionId?: string
  ): Promise<VoterEligibility>

  /** Build, sign and relay the ballot. Returns the voter's receipt. */
  castVote(input: CastVoteInput): Promise<CastVoteResult>

  /** Current tally. */
  getResults(processId: string, choices: Array<{ value: number; title: string }>): Promise<ElectionResults>

  /** Push eligible citizens into the organization memberbase. */
  syncCensusMembers(members: CensusMemberInput[]): Promise<CensusSyncResult>
}
