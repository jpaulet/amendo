// Pure rules for amendments to current law: diff, voting outcome, conflicts,
// and who may do what in which state.
//
//   node --import tsx --test test/ai/amendment-rules.test.ts

import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { canAct, decideOutcome, diffStats, diffWords, isInConflict } from "@/lib/amendment-rules"

describe("diffWords", () => {
  it("rebuilds both sides exactly", () => {
    const before = "1. La sentencia se dictará dentro de los veinte días.\n2. Texto final."
    const after = "1. La sentencia se dictará dentro de los diez días hábiles.\n2. Texto final."
    const ops = diffWords(before, after)
    assert.equal(ops.filter((o) => o.type !== "add").map((o) => o.text).join(""), before)
    assert.equal(ops.filter((o) => o.type !== "del").map((o) => o.text).join(""), after)
    assert.deepEqual(diffStats(ops), { added: 3, removed: 2 })
  })

  it("reports no change for identical text", () => {
    assert.deepEqual(diffWords("igual", "igual"), [{ type: "same", text: "igual" }])
  })
})

describe("decideOutcome", () => {
  it("needs quorum", () => {
    assert.deepEqual(decideOutcome(5, 0, "LEC", 10), { result: "RECHAZADA", share: 1, reason: "quorum" })
  })

  it("uses a simple majority for ordinary law and 3/5 for the Constitution", () => {
    assert.equal(decideOutcome(11, 9, "LEC", 10).result, "APROBADA") // 55%
    assert.equal(decideOutcome(11, 9, "CE", 10).result, "RECHAZADA") // 55% < 60%
    assert.equal(decideOutcome(13, 7, "CE", 10).result, "APROBADA") // 65%
  })

  it("does not approve on a tie", () => {
    assert.equal(decideOutcome(10, 10, "LEC", 10).result, "RECHAZADA")
    assert.equal(decideOutcome(12, 8, "CE", 10).result, "RECHAZADA") // exactly 60%
  })
})

describe("conflicts and permissions", () => {
  it("flags an amendment written against an older version", () => {
    assert.equal(isInConflict(1, 1), false)
    assert.equal(isInConflict(1, 2), true)
  })

  it("only lets the author edit or open voting, and only while open", () => {
    const author = { isAuthor: true, isAdmin: false }
    const other = { isAuthor: false, isAdmin: false }
    assert.equal(canAct("editar", "ABIERTA", author), true)
    assert.equal(canAct("editar", "ABIERTA", other), false)
    assert.equal(canAct("editar", "EN_VOTACION", author), false)
    assert.equal(canAct("abrir_votacion", "ABIERTA", author), true)
    assert.equal(canAct("cerrar_votacion", "EN_VOTACION", author), false)
    assert.equal(canAct("cerrar_votacion", "EN_VOTACION", { isAuthor: false, isAdmin: true }), true)
    assert.equal(canAct("retirar", "APROBADA", author), false)
  })
})
