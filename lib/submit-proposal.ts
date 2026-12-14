// Client helper: turns a generated proposal (with its ballot) into a saved
// proposal via POST /api/proposals. Shared by the hero modal and the AI Lab.

import type { ProposalResult } from "@/components/ai-proposal-pipeline"

export async function submitProposal(result: ProposalResult, idea: string): Promise<{ id: string }> {
  const b = result.ballot
  const description = b
    ? `Problema: ${b.problem}\n\nSolución: ${b.solution}${b.affected.length ? `\n\nA quién afecta: ${b.affected.join(", ")}` : ""}`
    : result.summary || idea

  const res = await fetch("/api/proposals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: (b?.title || result.title).slice(0, 200),
      description,
      legalText: result.legalText || null,
      originalInput: idea,
      category: result.category || "Gobernanza",
      ballot: b ?? undefined,
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `No se pudo guardar la propuesta (${res.status}).`)
  return { id: data.id }
}
