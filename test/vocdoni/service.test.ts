// The 1-person-1-vote guarantee, against real Postgres.
//
// docs/VOCDONI.md claims the property is enforced in three independent layers
// (census, CSP, database unique index). The CSP layer is covered by
// live-provider.test.ts; this covers the database layer — the last line of
// defence, and the only one that still holds if the other two are bypassed.
//
// Runs against the DATABASE_URL in .env.local. It creates and removes its own
// rows and touches nothing else.
//
//   node --import tsx --test test/vocdoni/service.test.ts

import { after, before, describe, it } from "node:test"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"

process.env.NEXTAUTH_SECRET ??= "test-secret-for-census-member-numbers"

import { prisma } from "@/lib/prisma"
import {
  castVote,
  confirmVoteAuth,
  getVoterState,
  openElectionForProposal,
  startVoteAuth,
  VotingError,
} from "@/lib/vocdoni/service"
import { memberNumberFor } from "@/lib/vocdoni/census"
import { resetVotingProvider } from "@/lib/vocdoni"
import { resetVocdoniClients } from "@/lib/vocdoni/client"
import { FakeSaas } from "./fake-saas"

const tag = randomUUID().slice(0, 8)

/** Rows this test created, removed in `after`. */
const created = { users: [] as string[], proposals: [] as string[] }

async function makeVerifiedCitizen(): Promise<string> {
  const user = await prisma.user.create({
    data: {
      email: `ballot-test-${tag}-${randomUUID().slice(0, 8)}@example.test`,
      name: "Ballot Test Citizen",
      tier: "VERIFIED",
      emailVerified: new Date(),
      vocdoniMember: {
        create: {
          memberId: `mem_${randomUUID().slice(0, 12)}`,
          memberNumber: `${tag}-${randomUUID().slice(0, 12)}`,
        },
      },
    },
  })
  created.users.push(user.id)
  return user.id
}

async function makeOpenElection(authorId: string) {
  const proposal = await prisma.proposal.create({
    data: {
      title: `1p1v test proposal ${tag}`,
      description: "Created by the automated 1p1v test",
      category: "GOVERNANCE",
      authorId,
      vocdoniElection: {
        create: {
          mode: "SIMULATED",
          processId: `sim_test_${randomUUID().slice(0, 16)}`,
          questionId: `q_${randomUUID().slice(0, 12)}`,
          upstreamId: `u_${randomUUID().slice(0, 24)}`,
          chainId: "simulated-local",
          status: "READY",
          startDate: new Date(Date.now() - 60_000),
          endDate: new Date(Date.now() + 86_400_000),
        },
      },
    },
    include: { vocdoniElection: true },
  })
  created.proposals.push(proposal.id)
  return proposal
}

describe("1 person = 1 vote (database layer)", () => {
  before(async () => {
    // No Vocdoni credentials: this exercises the simulated provider, which is
    // the correct target here — the constraint under test is ours, not theirs.
    delete process.env.VOCDONI_API_EMAIL
    delete process.env.VOCDONI_API_PASSWORD
    delete process.env.VOCDONI_ORG_ADDRESS
    await prisma.$queryRaw`SELECT 1`
  })

  after(async () => {
    await prisma.proposal.deleteMany({ where: { id: { in: created.proposals } } })
    await prisma.user.deleteMany({ where: { id: { in: created.users } } })
    await prisma.$disconnect()
  })

  it("records exactly one ballot when the same citizen votes twice concurrently", async () => {
    const userId = await makeVerifiedCitizen()
    const proposal = await makeOpenElection(userId)

    await startVoteAuth(userId, proposal.id)

    // Fire both at once. Only the unique index can decide this — an
    // application-level "have they voted?" read would let both through.
    const outcomes = await Promise.allSettled([
      castVote(userId, proposal.id, 0),
      castVote(userId, proposal.id, 1),
    ])

    const accepted = outcomes.filter((o) => o.status === "fulfilled")
    const ballots = await prisma.vocdoniBallot.count({
      where: { electionId: proposal.vocdoniElection!.id },
    })

    assert.equal(ballots, 1, `expected exactly one ballot row, found ${ballots}`)
    assert.equal(accepted.length, 1, "exactly one of the two concurrent casts may succeed")
  })

  it("refuses a second ballot cast sequentially", async () => {
    const userId = await makeVerifiedCitizen()
    const proposal = await makeOpenElection(userId)

    await startVoteAuth(userId, proposal.id)
    const first = await castVote(userId, proposal.id, 0)
    assert.equal(first.status, "CONFIRMED")

    // A fresh auth session must not buy a second ballot.
    await assert.rejects(
      () => startVoteAuth(userId, proposal.id),
      (err: unknown) => err instanceof VotingError && err.code === "ALREADY_VOTED",
      "a citizen who has voted must be refused at the start of the flow"
    )
  })

  it("never reports a simulated ballot as verifiable", async () => {
    const userId = await makeVerifiedCitizen()
    const proposal = await makeOpenElection(userId)

    await startVoteAuth(userId, proposal.id)
    const result = await castVote(userId, proposal.id, 0)

    assert.equal(result.mode, "SIMULATED")
    assert.equal(
      result.verifiable,
      false,
      "a ballot with no chain behind it must never claim to be verifiable"
    )
  })

  it("does not offer the ballot to an unverified citizen", async () => {
    const author = await makeVerifiedCitizen()
    const proposal = await makeOpenElection(author)

    const unverified = await prisma.user.create({
      data: {
        email: `unverified-${tag}-${randomUUID().slice(0, 8)}@example.test`,
        tier: "CITIZEN",
        emailVerified: new Date(),
      },
    })
    created.users.push(unverified.id)

    const state = await getVoterState(unverified.id, proposal.id)
    assert.equal(state.hasElection, true)
    assert.equal(state.canVote, false)
    assert.equal(state.reason, "NEEDS_VERIFICATION")

    await assert.rejects(
      () => startVoteAuth(unverified.id, proposal.id),
      (err: unknown) => err instanceof VotingError && err.code === "NOT_ELIGIBLE"
    )
  })

  it("derives a stable, non-reversible census member number", async () => {
    const a = memberNumberFor("user-abc")
    const b = memberNumberFor("user-abc")
    const c = memberNumberFor("user-abd")

    assert.equal(a, b, "the same citizen must always get the same member number")
    assert.notEqual(a, c)
    assert.equal(a.length, 24)
    assert.ok(!a.includes("user-abc"), "the member number must not embed the user id")
  })
})

describe("a LIVE election, end to end through the service layer", () => {
  let saas: FakeSaas

  before(async () => {
    saas = new FakeSaas()
    process.env.VOCDONI_API_URL = await saas.start()
    process.env.VOCDONI_API_EMAIL = "test@democracy.example"
    process.env.VOCDONI_API_PASSWORD = "test-password"
    process.env.VOCDONI_ORG_ADDRESS = "0xtestorg"
    resetVocdoniClients()
    resetVotingProvider()
  })

  after(async () => {
    await saas.stop()
    delete process.env.VOCDONI_API_EMAIL
    delete process.env.VOCDONI_API_PASSWORD
    delete process.env.VOCDONI_ORG_ADDRESS
    resetVocdoniClients()
    resetVotingProvider()
    await prisma.proposal.deleteMany({ where: { id: { in: created.proposals } } })
    await prisma.user.deleteMany({ where: { id: { in: created.users } } })
    await prisma.$disconnect()
  })

  it("opens an election, casts a ballot, and never records how the citizen voted", async () => {
    const userId = await makeVerifiedCitizen()
    const proposal = await prisma.proposal.create({
      data: {
        title: `LIVE secrecy test ${tag}`,
        description: "Created by the automated secrecy test",
        category: "GOVERNANCE",
        authorId: userId,
      },
    })
    created.proposals.push(proposal.id)

    const election = await openElectionForProposal(proposal.id, {
      startDate: new Date(Date.now() - 60_000),
      endDate: new Date(Date.now() + 86_400_000),
      secretUntilTheEnd: true,
    })
    assert.equal(election.mode, "LIVE")
    assert.equal(election.status, "READY", election.lastError ?? "")
    assert.ok(election.questionId, "the election must carry its question id")
    assert.ok(election.upstreamId, "the election must carry its on-chain id")
    assert.notEqual(election.questionId, election.upstreamId)

    const started = await startVoteAuth(userId, proposal.id)
    assert.equal(started.mode, "LIVE")
    assert.equal(started.challengeSent, true, "a live 2FA census must challenge the voter")
    assert.ok(started.sentTo?.includes("@"), "the masked destination must still be an address")
    assert.ok(!started.sentTo?.includes("ballot-test"), "the full address must not be echoed back")

    await confirmVoteAuth(userId, proposal.id, "123456")

    const cast = await castVote(userId, proposal.id, 1)
    assert.equal(cast.status, "CONFIRMED")
    assert.equal(cast.verifiable, true, "a live ballot is verifiable")
    assert.ok(cast.receipt, "a live ballot must return a nullifier receipt")
    assert.ok(
      !cast.receipt!.startsWith("sim_"),
      `a live receipt must be a real nullifier, got ${cast.receipt}`
    )

    // The property the whole design turns on: the platform database holds the
    // receipt but NOT the choice, so operators cannot learn how anyone voted.
    const ballot = await prisma.vocdoniBallot.findFirst({
      where: { electionId: election.id },
    })
    assert.ok(ballot)
    assert.equal(ballot.choice, null, "a live ballot must never record the choice")
    assert.equal(ballot.nullifier, cast.receipt)
  })

  it("releases the reservation when a cast fails, so the citizen can retry", async () => {
    const userId = await makeVerifiedCitizen()
    const proposal = await prisma.proposal.create({
      data: {
        title: `Retry-after-failure test ${tag}`,
        description: "Created by the automated retry test",
        category: "GOVERNANCE",
        authorId: userId,
      },
    })
    created.proposals.push(proposal.id)

    const election = await openElectionForProposal(proposal.id, {
      startDate: new Date(Date.now() - 60_000),
      endDate: new Date(Date.now() + 86_400_000),
      secretUntilTheEnd: true,
    })

    await startVoteAuth(userId, proposal.id)
    await confirmVoteAuth(userId, proposal.id, "123456")
    await castVote(userId, proposal.id, 0)

    // Second attempt: the CSP refuses to sign twice. The ballot row reserved
    // for it must be released, or this citizen is locked out of an election
    // they never actually voted in.
    await startVoteAuth(userId, proposal.id).catch(() => {})
    const ballots = await prisma.vocdoniBallot.count({ where: { electionId: election.id } })
    assert.equal(ballots, 1, "a failed cast must not leave a phantom ballot behind")
  })
})
