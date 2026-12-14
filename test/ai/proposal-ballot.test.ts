// The ballot normalizer sits between untrusted AI output and what citizens
// vote on. These cover the guarantees the UI relies on.
//
//   node --import tsx --test test/ai/proposal-ballot.test.ts

import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { ETHICS_CHECKS, formatEstimate, heuristicBallot, normalizeBallot } from "@/lib/proposal-ballot"

const base = {
  type: "mejora_servicio",
  title: "Plazo máximo para ver a un especialista",
  problem: "La espera es excesiva.",
  solution: "Fijar un plazo máximo legal.",
  affected: ["Pacientes", ""],
  benefits: [],
  votingQuestion: "¿Apoyas fijar un plazo máximo?",
  ethics: [],
  legalChanges: [],
}

describe("normalizeBallot", () => {
  it("rejects output without problem or solution", () => {
    assert.equal(normalizeBallot({ ...base, problem: "" }), null)
    assert.equal(normalizeBallot("not an object"), null)
  })

  it("drops an estimate that has no stated assumptions", () => {
    const b = normalizeBallot({
      ...base,
      benefits: [
        { kind: "ahorro", description: "Menos bajas", estimate: { value: 5_000_000, unit: "€" }, confidence: "alta" },
        { kind: "tiempo", description: "Menos espera", estimate: { value: 40, unit: "días", basis: "media actual 90 → 50" }, confidence: "media" },
      ],
    })!
    assert.equal(b.benefits[0].estimate, undefined)
    assert.deepEqual(b.benefits[1].estimate, { value: 40, unit: "días", basis: "media actual 90 → 50" })
  })

  it("falls back to safe values for unknown enums", () => {
    const b = normalizeBallot({ ...base, type: "revolución", benefits: [{ kind: "x", description: "d", confidence: "total" }] })!
    assert.equal(b.type, "iniciativa")
    assert.equal(b.benefits[0].kind, "social")
    assert.equal(b.benefits[0].confidence, "baja")
    assert.deepEqual(b.affected, ["Pacientes"])
  })

  it("always reports every ethics check", () => {
    const b = normalizeBallot(base)!
    assert.deepEqual(b.ethics.map((e) => e.id).sort(), Object.keys(ETHICS_CHECKS).sort())
    assert.ok(b.ethics.every((e) => e.status === "ok"))
  })

  it("does not let the AI clear a conflict the moderation flags caught", () => {
    const b = normalizeBallot(
      { ...base, ethics: [{ id: "racismo", status: "ok" }] },
      [{ category: "RACISM", severity: "HIGH", reason: "Excluye por origen" }],
    )!
    const racismo = b.ethics.find((e) => e.id === "racismo")!
    assert.equal(racismo.status, "conflicto")
    assert.equal(racismo.note, "Excluye por origen")
  })

  it("marks a legal change as required when the type or the changes say so", () => {
    assert.equal(normalizeBallot({ ...base, type: "cambio_legal" })!.requiresLegalChange, true)
    const withChange = normalizeBallot({
      ...base,
      legalChanges: [{ norm: "Ley 41/2002", action: "añadir", proposedText: "Plazo máximo de 60 días." }, { norm: "", proposedText: "x" }],
    })!
    assert.equal(withChange.requiresLegalChange, true)
    assert.equal(withChange.legalChanges.length, 1)
  })
})

describe("heuristicBallot", () => {
  it("splits a structured idea and never invents figures", () => {
    const b = heuristicBallot(
      "Problema: los juicios civiles son demasiado lentos. Propuesta: establecer por ley plazos procesales máximos. Beneficia a familias, trabajadores y autónomos.",
    )
    assert.equal(b.problem, "Los juicios civiles son demasiado lentos.")
    assert.equal(b.solution, "Establecer por ley plazos procesales máximos.")
    assert.deepEqual(b.affected, ["familias", "trabajadores", "autónomos"])
    assert.equal(b.type, "cambio_legal")
    assert.ok(b.benefits.every((x) => x.estimate === undefined))
  })

  it("uses the whole text when it has no sections", () => {
    const b = heuristicBallot("El alquiler es demasiado caro para los jóvenes.")
    assert.equal(b.problem, "El alquiler es demasiado caro para los jóvenes.")
    assert.equal(b.solution, b.problem)
  })
})

describe("formatEstimate", () => {
  it("abbreviates large euro amounts", () => {
    assert.equal(formatEstimate({ value: 1_200_000, unit: "€", period: "al año", basis: "b" }), "1,2 M € al año")
    assert.equal(formatEstimate({ value: 35_000, unit: "€", basis: "b" }), "35 k €")
    assert.equal(formatEstimate({ value: 40, unit: "días", basis: "b" }), "40 días")
  })
})
