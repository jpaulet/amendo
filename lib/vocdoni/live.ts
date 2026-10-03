// Real Vocdoni SaaS integration.
//
// Flow, end to end:
//
//   syncCensusMembers()  org memberbase  ← eligible citizens (VERIFIED+)
//   createElection()     POST /processes  with an inline CSP census spec
//   publishElection()    POST /processes/{id}/publish  → on-chain, votable
//   requestVoteAuth()    POST /processes/{id}/auth      → OTP to voter's email
//   confirmVoteAuth()    POST /processes/{id}/auth/1    → verified token
//   castVote()           POST /processes/{id}/sign  → build+sign envelope → relay
//                        → poll the job → nullifier (the voter's receipt)
//
// One person = one vote is enforced in three independent places: the census
// carries exactly one member per verified citizen, the CSP refuses to sign a
// second time for the same election, and our own DB has a unique constraint.
// The census is created NON-weighted, so every ballot carries weight 1.

import { EphemeralSigner } from "@vocdoni/api-voting"
import type { EncryptionKey } from "@vocdoni/api-types"
import type {
  CastVoteInput,
  CastVoteResult,
  CensusMemberInput,
  CensusSyncResult,
  CreateElectionInput,
  ElectionHandle,
  ElectionResults,
  ElectionStatus,
  VoteAuthChallenge,
  VoterEligibility,
  VotingMode,
} from "./types"
import type { VotingProvider } from "./provider"
import { getVocdoniClients, type VocdoniClients } from "./client"

/** CSP auth fields our census authenticates on: member number + email OTP. */
const AUTH_FIELDS = ["memberNumber"] as const
const TWO_FA_FIELDS = ["email"] as const

export class VocdoniConfigurationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "VocdoniConfigurationError"
  }
}

function clients(): VocdoniClients {
  const c = getVocdoniClients()
  if (!c) {
    throw new VocdoniConfigurationError(
      "Vocdoni live mode requested but VOCDONI_API_EMAIL / VOCDONI_API_PASSWORD / VOCDONI_ORG_ADDRESS are not all set."
    )
  }
  return c
}

/**
 * Map the SaaS question status onto our own lifecycle vocabulary.
 *
 * NOTE the wire-vs-client discrepancy: the backend emits `READY` for a live
 * question, but `@vocdoni/api-client` rewrites it to `ONGOING` on every read
 * (`normalizeQuestionStatus`). So `ONGOING` — not `READY` — is what actually
 * arrives here. `READY` is still accepted for raw wire data that bypassed the
 * client.
 *
 * Unknown and not-yet-started states must NOT fall through to "READY": that
 * would advertise an election as votable before its window opens.
 */
function toElectionStatus(published: boolean, questionStatus?: string): ElectionStatus {
  if (!published) return "DRAFT"
  switch ((questionStatus ?? "").toUpperCase()) {
    case "ONGOING":
    case "READY":
      return "READY"
    case "UPCOMING":
      return "UPCOMING"
    case "PAUSED":
      return "PAUSED"
    case "ENDED":
    case "RESULTS":
      return "ENDED"
    case "CANCELED":
      return "CANCELED"
    default:
      // PROCESS_UNKNOWN, or anything the API grows later. Refusing to guess is
      // the safe default for a binding vote.
      return "FAILED"
  }
}

export class LiveVotingProvider implements VotingProvider {
  readonly mode: VotingMode = "LIVE"

  async createElection(input: CreateElectionInput): Promise<ElectionHandle> {
    const { client, config } = clients()

    const processId = await client.elections.create({
      orgAddress: config.orgAddress,
      title: input.title,
      description: input.description,
      startDate: input.startDate.toISOString(),
      endDate: input.endDate.toISOString(),
      census: {
        authFields: [...AUTH_FIELDS],
        twoFaFields: [...TWO_FA_FIELDS],
        // Explicit member selection. Absent memberIds would make the census
        // organization-wide, which would silently enfranchise every org member
        // rather than the verified citizens we selected.
        memberIds: input.memberIds ?? [],
        // NEVER true. Weighted censuses are how token-voting platforms end up
        // with plutocracy; this platform is 1 person = 1 vote.
        weighted: false,
      },
      questions: [
        {
          title: input.question,
          description: input.description,
          choices: input.choices.map((c) => ({ title: c.title, value: c.value })),
          // Lowercase is required — the backend rejects "singleChoice".
          type: "singlechoice",
          secretUntilTheEnd: input.secretUntilTheEnd ?? true,
          metadata: {
            proposalId: input.proposalId,
            ...(input.meta ?? {}),
          },
        },
      ],
    })

    return this.getElection(processId)
  }

  async publishElection(processId: string): Promise<ElectionHandle> {
    const { client } = clients()
    // publishAndWait polls the async job for us and resolves once the process
    // is actually on-chain, so callers get a votable process or an exception.
    await client.elections.publishAndWait(processId)
    return this.getElection(processId)
  }

  async getElection(processId: string): Promise<ElectionHandle> {
    const { client } = clients()
    const process = await client.elections.get(processId)
    const question = process.questions?.[0]

    return {
      mode: this.mode,
      processId: process.id,
      questionId: question?.id,
      upstreamId: question?.upstreamId,
      // Read the chain id off the process, never off /info: a process
      // published before a chain migration signs against its own older id.
      chainId: process.chainId,
      censusSize: process.census?.size ?? 0,
      status: toElectionStatus(process.published, question?.status),
    }
  }

  async requestVoteAuth(
    processId: string,
    member: { memberNumber: string; email: string }
  ): Promise<VoteAuthChallenge> {
    const { client } = clients()
    const res = await client.processes.authStep0(processId, {
      memberNumber: member.memberNumber,
      email: member.email,
    })
    if (!res.authToken) {
      throw new Error("Vocdoni auth step 0 returned no token")
    }
    // With twoFaFields set the token is unverified until the OTP is confirmed.
    return { authToken: res.authToken, challengeSent: TWO_FA_FIELDS.length > 0 }
  }

  async confirmVoteAuth(processId: string, authToken: string, otp: string): Promise<VoteAuthChallenge> {
    const { client } = clients()
    const res = await client.processes.authStep1(processId, {
      authToken,
      authData: [otp],
    })
    if (!res.authToken) {
      throw new Error("Vocdoni auth step 1 returned no token — the code may be wrong or expired")
    }
    return { authToken: res.authToken, challengeSent: false }
  }

  async checkEligibility(
    processId: string,
    authToken: string,
    questionId?: string
  ): Promise<VoterEligibility> {
    const { client } = clients()
    const res = await client.processes.check(processId, { authToken })
    if (!res.belongsToProcess) {
      return { eligible: false, hasVoted: false, reason: "Not a member of this census" }
    }
    // Match on id. Positional access silently reads the wrong question the
    // moment a process carries more than one.
    const question = questionId
      ? res.questions?.find((q) => q.questionId === questionId)
      : res.questions?.[0]
    if (!question) {
      return { eligible: false, hasVoted: false, reason: "Question not found in this process" }
    }
    return {
      eligible: question?.canVote ?? false,
      hasVoted: question?.hasVoted ?? false,
      reason: question?.canVote === false ? "Not eligible for this question" : undefined,
    }
  }

  async castVote(input: CastVoteInput): Promise<CastVoteResult> {
    const { client, voting } = clients()

    // A fresh keypair per vote. The CSP signs this address, and the address is
    // what appears on-chain — so the ballot is unlinkable to the account.
    const signer = new EphemeralSigner()

    // The CSP answers a second signing attempt for the same member+election
    // with an error — that is the CSP half of the 1p1v guarantee, an expected
    // outcome rather than an exceptional one. Report it instead of letting it
    // escape as an unhandled 500.
    let signed
    try {
      signed = await client.processes.sign(input.processId, {
        authToken: input.authToken,
        electionId: input.electionId,
        payload: signer.address,
      })
    } catch (err) {
      return {
        status: "FAILED",
        error: err instanceof Error ? err.message : "CSP refused to sign this ballot",
      }
    }
    if (!signed.signature) {
      return { status: "FAILED", error: "CSP refused to sign this ballot" }
    }

    // secretUntilTheEnd elections need the on-chain encryption keys, which the
    // keykeepers publish shortly AFTER the process goes live. Absence means
    // "not yet", not "none" — so poll. A citizen who happens to vote inside
    // that window must not be turned away, and must certainly never have their
    // ballot cast in cleartext.
    let encryptionKeys: EncryptionKey[] | undefined
    if (input.secretUntilTheEnd) {
      encryptionKeys = await this.awaitEncryptionKeys(input.processId, input.questionId)
      if (!encryptionKeys?.length) {
        return {
          status: "FAILED",
          error: "Encryption keys are not published yet — retry shortly",
        }
      }
    }

    const jobId = await voting.vote({
      processId: input.electionId,
      chainId: input.chainId,
      choices: [input.choice],
      signer,
      cspSignature: signed.signature,
      cspWeight: signed.weight,
      encryptionKeys,
    })

    try {
      const job = await client.jobs.waitFor(jobId)
      const nullifier = job.result?.voteID
      if (!nullifier) {
        return { status: "RELAYED", jobId, error: "Relayed but no nullifier returned yet" }
      }
      return { status: "CONFIRMED", jobId, nullifier }
    } catch (err) {
      // The vote may still land — record the job id so it can be reconciled.
      return {
        status: "RELAYED",
        jobId,
        error: err instanceof Error ? err.message : "Relay job did not complete",
      }
    }
  }

  /**
   * Poll a question until its vote-encryption keys appear.
   *
   * The keykeepers publish them asynchronously after the process goes on-chain,
   * so a ballot cast inside that window would otherwise be refused. Backs off,
   * and eventually gives up rather than blocking a request forever.
   *
   * Keyed on the QUESTION id (`/processes/{id}/questions/{questionId}`).
   * Passing `electionId` — the 64-hex on-chain id — 404s here.
   */
  private async awaitEncryptionKeys(
    processId: string,
    questionId: string
  ): Promise<EncryptionKey[] | undefined> {
    const { client } = clients()
    const backoffMs = [0, 250, 500, 1000, 2000, 4000]

    for (const wait of backoffMs) {
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
      const question = await client.processes.getQuestion(processId, questionId)
      if (question.encryptionKeys?.length) return question.encryptionKeys
    }
    return undefined
  }

  async getResults(
    processId: string,
    choices: Array<{ value: number; title: string }>
  ): Promise<ElectionResults> {
    const { client } = clients()
    const res = await client.elections.getResults(processId)
    const question = res.questions?.[0]
    const matrix = question?.results

    // Absent/empty matrix means "no tally yet" — either no votes, or a
    // secretUntilTheEnd election still encrypted. Do not render it as zeros
    // without saying so.
    if (!matrix?.length) {
      return {
        processId,
        totalVotes: question?.voteCount ?? 0,
        finalResults: question?.finalResults ?? false,
        choices: choices.map((c) => ({ ...c, votes: 0 })),
        tallyAvailable: false,
      }
    }

    // A single-choice question has one row, indexed by choice value. Sparse
    // choice values leave empty buckets, so index rather than zip.
    const row = matrix[0] ?? []
    return {
      processId,
      totalVotes: question?.voteCount ?? 0,
      finalResults: question?.finalResults ?? false,
      choices: choices.map((c) => ({
        ...c,
        votes: Number(row[c.value] ?? 0),
      })),
      tallyAvailable: true,
    }
  }

  async syncCensusMembers(members: CensusMemberInput[]): Promise<CensusSyncResult> {
    const { client, config } = clients()
    if (members.length === 0) return { synced: 0, members: [] }

    const added = await client.organizations.addMembers(
      config.orgAddress,
      members.map((m) => ({
        memberNumber: m.memberNumber,
        email: m.email,
        name: m.name,
      }))
    )

    // The backend may run a large batch asynchronously and hand back a job id
    // instead of inserting inline. Listing the memberbase before that job
    // finishes returns a partial view, and every unlisted citizen would be
    // dropped from the census — verified, but permanently unable to vote.
    if (added.jobId) {
      await client.jobs.waitFor(added.jobId)
    }

    // addMembers reports counts, not the assigned ids, so read the memberbase
    // back to resolve memberNumber → memberId.
    const byNumber = await this.memberIdsByNumber(config.orgAddress)

    const resolved = members
      .map((m) => ({
        userId: m.userId,
        memberNumber: m.memberNumber,
        memberId: byNumber.get(m.memberNumber) ?? "",
      }))
      .filter((m) => m.memberId)

    if (resolved.length !== members.length) {
      // Loudly, rather than quietly enfranchising fewer people than intended.
      console.error(
        `[vocdoni] census sync resolved ${resolved.length} of ${members.length} members. ` +
          "The unresolved citizens are NOT in the census and cannot vote."
      )
    }

    return { synced: resolved.length, members: resolved }
  }

  /**
   * Full memberNumber → memberId map for an organization.
   *
   * `listMembers` is paginated. Reading only the first page silently truncates
   * the census at the page size, so walk every page.
   */
  private async memberIdsByNumber(orgAddress: string): Promise<Map<string, string>> {
    const byNumber = new Map<string, string>()
    let page: number | undefined = undefined
    const seen = new Set<number>()

    for (;;) {
      const listed = await clients().client.organizations.listMembers(orgAddress, page)
      for (const m of listed.members ?? []) {
        if (m.memberNumber && m.id) byNumber.set(m.memberNumber, m.id)
      }

      const next = listed.pagination?.nextPage
      // `nextPage` is null on the last page. The `seen` guard stops a
      // misbehaving backend that keeps pointing at a page we already read.
      if (next == null || seen.has(next)) break
      seen.add(next)
      page = next
    }

    return byNumber
  }
}
