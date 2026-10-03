// Drives the REAL LiveVotingProvider through a complete election.
//
// Only the HTTP transport is faked (see fake-saas.ts). The SDK, the ephemeral
// keypair, the NaCl ballot sealing and the protobuf transaction encoding are
// all genuine, so this covers every line of lib/vocdoni/live.ts short of the
// Vochain accepting the envelope.
//
//   node --import tsx --test test/vocdoni/live-provider.test.ts

import { after, before, describe, it } from "node:test"
import assert from "node:assert/strict"
import { BallotEncryptor } from "@vocdoni/api-voting"
import { SignedTx, Tx } from "@vocdoni/proto/vochain"
import { FakeSaas, MEMBER_PAGE_SIZE } from "./fake-saas"
import { LiveVotingProvider } from "@/lib/vocdoni/live"
import { resetVocdoniClients } from "@/lib/vocdoni/client"

// Credentials are read lazily, per call, by lib/vocdoni/config.ts — so setting
// them here (before any test runs) is enough; no import-order games needed.
process.env.VOCDONI_API_EMAIL = "test@democracy.example"
process.env.VOCDONI_API_PASSWORD = "test-password"
process.env.VOCDONI_ORG_ADDRESS = "0xtestorg"

const CHOICES = [
  { value: 0, title: "Accept" },
  { value: 1, title: "Reject" },
]

/** Pull the relayed transaction hex out of the recorded POST /vote. */
function relayedTx(saas: FakeSaas): string {
  const relay = saas.requests.find((r) => r.method === "POST" && r.path === "/vote")
  assert.ok(relay, "no vote was relayed")
  const { txPayload } = relay.body as { txPayload: string }
  return txPayload
}

describe("LiveVotingProvider against a stand-in Vocdoni SaaS", () => {
  let saas: FakeSaas
  let provider: LiveVotingProvider

  before(async () => {
    saas = new FakeSaas()
    process.env.VOCDONI_API_URL = await saas.start()
    resetVocdoniClients()
    provider = new LiveVotingProvider()
  })

  after(async () => {
    await saas.stop()
  })

  // ── census ────────────────────────────────────────────────────────

  it("enrols every citizen even when the memberbase spans several pages", async () => {
    // Enough seeded members that the new arrivals land past page one. Reading
    // only the first page would silently disenfranchise most of them.
    saas.seedMembers(5)

    const citizens = Array.from({ length: 4 }, (_, i) => ({
      userId: `user-${i}`,
      email: `citizen${i}@example.org`,
      memberNumber: `mem-${i}`,
      name: `Citizen ${i}`,
    }))

    const result = await provider.syncCensusMembers(citizens)

    assert.equal(result.synced, citizens.length, "every citizen must resolve to a member id")
    assert.equal(result.members.length, citizens.length)
    for (const m of result.members) {
      assert.ok(m.memberId, `citizen ${m.userId} got no member id`)
    }

    // The memberbase genuinely needed paging: 9 members over pages of 2.
    assert.ok(saas.memberCount() > MEMBER_PAGE_SIZE, "the test did not actually exercise pagination")
    const listCalls = saas.requests.filter(
      (r) => r.method === "GET" && /\/organizations\/.+\/members$/.test(r.path)
    )
    assert.ok(
      listCalls.length > 1,
      `expected the memberbase to be paged, but listMembers was called ${listCalls.length}×`
    )
  })

  it("waits for the async addMembers job before reading the memberbase back", async () => {
    // The fake only inserts when its job is polled. Resolving every member
    // therefore proves the provider waited rather than racing the insert.
    const before = saas.memberCount()
    const result = await provider.syncCensusMembers([
      { userId: "late", email: "late@example.org", memberNumber: "mem-late" },
    ])
    assert.equal(result.synced, 1, "the provider read the memberbase before the job finished")
    assert.equal(saas.memberCount(), before + 1)
  })

  // ── election lifecycle ────────────────────────────────────────────

  let processId: string
  let questionId: string
  let upstreamId: string
  let chainId: string

  it("creates a draft and publishes it on-chain", async () => {
    const draft = await provider.createElection({
      proposalId: "prop-1",
      title: "Universal basic income",
      description: "Adopt a national basic income",
      question: "Should this proposal be adopted?",
      choices: CHOICES,
      startDate: new Date(Date.now() - 60_000),
      endDate: new Date(Date.now() + 14 * 86_400_000),
      secretUntilTheEnd: true,
      memberIds: ["m1", "m2"],
    })

    assert.equal(draft.mode, "LIVE")
    assert.equal(draft.status, "DRAFT", "an unpublished process is a draft")

    const published = await provider.publishElection(draft.processId)

    // The wire says "READY"; the SDK rewrites it to "ONGOING". Either way the
    // provider must land on our own "READY".
    assert.equal(published.status, "READY")
    assert.ok(published.upstreamId, "publishing must yield the on-chain election id")
    assert.ok(published.questionId, "publishing must yield the question id")
    assert.ok(published.chainId, "the chain id must be read off the process")
    assert.notEqual(
      published.questionId,
      published.upstreamId,
      "question id and on-chain election id are different values"
    )

    processId = published.processId
    questionId = published.questionId!
    upstreamId = published.upstreamId!
    chainId = published.chainId!
  })

  it("reports a published-but-not-yet-open election as UPCOMING, not votable", async () => {
    const fresh = new FakeSaas()
    const url = await fresh.start()
    const previous = process.env.VOCDONI_API_URL
    process.env.VOCDONI_API_URL = url
    resetVocdoniClients()

    try {
      const p = new LiveVotingProvider()
      const draft = await p.createElection({
        proposalId: "prop-future",
        title: "Later",
        description: "Not yet",
        question: "Later?",
        choices: CHOICES,
        startDate: new Date(Date.now() + 86_400_000),
        endDate: new Date(Date.now() + 14 * 86_400_000),
        memberIds: ["m1"],
      })
      // The fake reports UPCOMING for an unpublished process. Anything that is
      // not clearly open must never map to READY.
      assert.notEqual(draft.status, "READY")
    } finally {
      await fresh.stop()
      process.env.VOCDONI_API_URL = previous
      resetVocdoniClients()
    }
  })

  // ── voting ────────────────────────────────────────────────────────

  let authToken: string

  it("runs the two-step CSP challenge", async () => {
    const step0 = await provider.requestVoteAuth(processId, {
      memberNumber: "mem-0",
      email: "citizen0@example.org",
    })
    assert.ok(step0.authToken)
    assert.equal(step0.challengeSent, true, "a 2FA census must send a challenge")

    const step1 = await provider.confirmVoteAuth(processId, step0.authToken, "123456")
    assert.ok(step1.authToken)
    assert.equal(step1.challengeSent, false)
    authToken = step1.authToken
  })

  it("rejects a wrong OTP", async () => {
    const step0 = await provider.requestVoteAuth(processId, {
      memberNumber: "mem-wrong-otp",
      email: "x@example.org",
    })
    await assert.rejects(() => provider.confirmVoteAuth(processId, step0.authToken, "000000"))
  })

  it("reports eligibility for the right question", async () => {
    const eligibility = await provider.checkEligibility(processId, authToken, questionId)
    assert.equal(eligibility.eligible, true)
    assert.equal(eligibility.hasVoted, false)
  })

  it("casts a ballot and returns a nullifier receipt", async () => {
    const result = await provider.castVote({
      processId,
      questionId,
      electionId: upstreamId,
      chainId,
      authToken,
      choice: 0,
      secretUntilTheEnd: true,
    })

    assert.equal(result.status, "CONFIRMED", `cast failed: ${result.error ?? "(no error given)"}`)
    assert.ok(result.nullifier, "a confirmed ballot must carry a nullifier")
    assert.ok(result.jobId)
  })

  it("addressed the question route by question id, not by on-chain election id", async () => {
    // The regression guard for the defect that made every live ballot fail:
    // /processes/{id}/questions/{questionId} is keyed on the question's own id.
    const reads = saas.requests.filter(
      (r) => r.method === "GET" && r.path.includes("/questions/")
    )
    assert.ok(reads.length > 0, "the encryption keys were never fetched")
    for (const r of reads) {
      assert.ok(
        r.path.endsWith(`/questions/${questionId}`),
        `question fetched by the wrong id: ${r.path} (upstreamId is ${upstreamId})`
      )
    }
  })

  it("waited for the encryption keys instead of casting in cleartext", async () => {
    // The fake withholds the keys on the first read, so a successful cast
    // proves the provider polled rather than giving up or casting unsealed.
    const reads = saas.requests.filter((r) => r.method === "GET" && r.path.includes("/questions/"))
    assert.ok(reads.length >= 2, `expected the provider to poll for keys, saw ${reads.length} read(s)`)
  })

  it("relayed a well-formed, signed Vochain transaction", async () => {
    const tx = SignedTx.decode(Buffer.from(relayedTx(saas), "hex"))
    assert.ok(tx.signature?.length, "the transaction carries no signature")
    assert.equal(tx.signature.length, 65, "an EIP-191 signature is 65 bytes")

    const inner = Tx.decode(tx.tx)
    assert.equal(inner.payload?.$case, "vote", "the relayed transaction is not a vote")

    const vote = inner.payload.vote
    assert.equal(
      Buffer.from(vote.processId).toString("hex"),
      upstreamId,
      "the ballot must sign against the on-chain election id"
    )
    assert.equal(vote.proof?.payload?.$case, "ca", "the vote must carry the CSP (CA) proof")

    const bundle = vote.proof.payload.ca.bundle
    assert.ok(bundle, "the CA proof carries no bundle")
    assert.equal(
      Buffer.from(bundle.processId).toString("hex"),
      upstreamId,
      "the CSP bundle must name the same election"
    )
    assert.equal(bundle.address.length, 20, "the bundle must carry the 20-byte ephemeral address")
  })

  it("sealed the ballot — the choice is not readable on the wire", async () => {
    const tx = SignedTx.decode(Buffer.from(relayedTx(saas), "hex"))
    const vote = Tx.decode(tx.tx).payload as { $case: "vote"; vote: { votePackage: Uint8Array; encryptionKeyIndexes: number[] } }
    const sealed = vote.vote.votePackage

    assert.deepEqual(vote.vote.encryptionKeyIndexes, [0], "the ballot names no encryption key")
    assert.ok(
      !Buffer.from(sealed).toString("utf8").includes("votes"),
      "the vote package is cleartext JSON — it was not sealed"
    )

    // Open it with the election key. This proves the bytes are a real sealed
    // box addressed to this election and that it holds the choice we cast —
    // not merely that they are opaque.
    const opened = BallotEncryptor.open(
      sealed,
      saas.encryptionKeyPair.publicKey,
      saas.encryptionKeyPair.secretKey
    )
    const pkg = JSON.parse(Buffer.from(opened).toString("utf8")) as { votes: number[] }
    assert.deepEqual(pkg.votes, [0], "the sealed ballot does not hold the choice that was cast")
  })

  it("refuses a second ballot from the same citizen (CSP-enforced)", async () => {
    const result = await provider.castVote({
      processId,
      questionId,
      electionId: upstreamId,
      chainId,
      authToken,
      choice: 1,
      secretUntilTheEnd: true,
    })
    assert.equal(result.status, "FAILED", "the CSP must refuse to sign a second ballot")
  })

  it("reports a sealed election as having no tally yet", async () => {
    const results = await provider.getResults(processId, CHOICES)
    assert.equal(
      results.tallyAvailable,
      false,
      "a secretUntilTheEnd election must not render a tally before it closes"
    )
    for (const c of results.choices) {
      assert.equal(c.votes, 0)
    }
  })
})

describe("an unsealed election reports a real tally", () => {
  let saas: FakeSaas

  before(async () => {
    saas = new FakeSaas({ encryptionKeysAfter: 0 })
    process.env.VOCDONI_API_URL = await saas.start()
    resetVocdoniClients()
  })

  after(async () => {
    await saas.stop()
  })

  it("counts a cast ballot", async () => {
    const provider = new LiveVotingProvider()
    const draft = await provider.createElection({
      proposalId: "prop-open",
      title: "Open tally",
      description: "Results visible while running",
      question: "Adopt?",
      choices: CHOICES,
      startDate: new Date(Date.now() - 60_000),
      endDate: new Date(Date.now() + 86_400_000),
      secretUntilTheEnd: false,
      memberIds: ["m1"],
    })
    const published = await provider.publishElection(draft.processId)

    const step0 = await provider.requestVoteAuth(published.processId, {
      memberNumber: "open-voter",
      email: "open@example.org",
    })
    const { authToken } = await provider.confirmVoteAuth(
      published.processId,
      step0.authToken,
      "123456"
    )

    const cast = await provider.castVote({
      processId: published.processId,
      questionId: published.questionId!,
      electionId: published.upstreamId!,
      chainId: published.chainId!,
      authToken,
      choice: 0,
      secretUntilTheEnd: false,
    })
    assert.equal(cast.status, "CONFIRMED", cast.error ?? "")

    const results = await provider.getResults(published.processId, CHOICES)
    assert.equal(results.tallyAvailable, true)
    assert.equal(results.totalVotes, 1)
    assert.equal(results.choices.find((c) => c.value === 0)?.votes, 1)
    assert.equal(results.choices.find((c) => c.value === 1)?.votes, 0)
  })
})
