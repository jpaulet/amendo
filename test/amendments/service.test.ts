// Merging amendments into current law, against real Postgres.
//
// Approval must write a new article version and send every other amendment
// voting on the same article back to debate; rejection must leave the law
// untouched. Runs against DATABASE_URL in .env.local and removes its rows.
//
//   node --env-file=.env.local --import tsx --test test/amendments/service.test.ts

import { after, before, describe, it } from "node:test"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"

import { prisma } from "@/lib/prisma"
import { closeVoting } from "@/lib/amendments"

const tag = randomUUID().slice(0, 8)
const LAW = `TEST-${tag}` // not "CE": simple-majority law
const userIds: string[] = []
let articleId = ""

async function makeUser(): Promise<string> {
  const u = await prisma.user.create({ data: { email: `amend-${tag}-${randomUUID().slice(0, 6)}@example.test`, name: "Amendment Test" } })
  userIds.push(u.id)
  return u.id
}

async function makeAmendment(authorId: string, proposedText: string, votes: { up: number; down: number }) {
  const article = await prisma.lawArticle.findUniqueOrThrow({ where: { id: articleId } })
  const a = await prisma.amendment.create({
    data: {
      articleId, authorId, title: `Test ${tag}`, rationale: "x".repeat(40), proposedText,
      baseVersion: article.version, baseText: article.text,
      status: "EN_VOTACION", votingOpenedAt: new Date(Date.now() - 8 * 86_400_000),
    },
  })
  for (let i = 0; i < votes.up + votes.down; i++) {
    const voter = await makeUser()
    await prisma.amendmentVote.create({ data: { amendmentId: a.id, userId: voter, voteType: i < votes.up ? "UP" : "DOWN" } })
  }
  return prisma.amendment.update({ where: { id: a.id }, data: { upvotes: votes.up, downvotes: votes.down } })
}

before(async () => {
  const art = await prisma.lawArticle.create({
    data: {
      lawId: LAW, lawTitle: "Ley de prueba", number: "Art. 1", title: "Prueba", titleGroup: "Test",
      text: "Texto original.", orderIndex: 0, versions: { create: { version: 1, text: "Texto original." } },
    },
  })
  articleId = art.id
})

after(async () => {
  await prisma.lawArticle.deleteMany({ where: { lawId: LAW } }) // cascades versions, amendments, votes
  await prisma.user.deleteMany({ where: { id: { in: userIds } } })
  await prisma.$disconnect()
})

describe("closeVoting", () => {
  it("does nothing before the deadline unless forced", async () => {
    const author = await makeUser()
    const a = await prisma.amendment.create({
      data: {
        articleId, authorId: author, title: "Early", rationale: "x".repeat(40), proposedText: "Otro.",
        baseVersion: 1, baseText: "Texto original.", status: "EN_VOTACION", votingOpenedAt: new Date(),
      },
    })
    await closeVoting(a.id)
    assert.equal((await prisma.amendment.findUniqueOrThrow({ where: { id: a.id } })).status, "EN_VOTACION")
    await prisma.amendment.delete({ where: { id: a.id } })
  })

  it("rejects without quorum and leaves the law untouched", async () => {
    const a = await makeAmendment(await makeUser(), "Texto sin quórum.", { up: 3, down: 0 })
    await closeVoting(a.id)
    assert.equal((await prisma.amendment.findUniqueOrThrow({ where: { id: a.id } })).status, "RECHAZADA")
    const art = await prisma.lawArticle.findUniqueOrThrow({ where: { id: articleId } })
    assert.equal(art.version, 1)
    assert.equal(art.text, "Texto original.")
  })

  it("merges an approved amendment and resets competing votes", async () => {
    const winner = await makeAmendment(await makeUser(), "Texto aprobado.", { up: 8, down: 3 })
    const rival = await makeAmendment(await makeUser(), "Texto rival.", { up: 2, down: 0 })

    await closeVoting(winner.id)

    const art = await prisma.lawArticle.findUniqueOrThrow({ where: { id: articleId }, include: { versions: true } })
    assert.equal(art.version, 2)
    assert.equal(art.text, "Texto aprobado.")
    assert.deepEqual(art.versions.map((v) => v.version).sort(), [1, 2])
    assert.equal(art.versions.find((v) => v.version === 2)?.amendmentId, winner.id)
    assert.equal((await prisma.amendment.findUniqueOrThrow({ where: { id: winner.id } })).status, "APROBADA")

    const r = await prisma.amendment.findUniqueOrThrow({ where: { id: rival.id } })
    assert.equal(r.status, "ABIERTA")
    assert.equal(r.upvotes, 0)
    assert.equal(await prisma.amendmentVote.count({ where: { amendmentId: rival.id } }), 0)
  })
})
