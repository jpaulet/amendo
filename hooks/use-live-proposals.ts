"use client"

import { useEffect, useState } from "react"
import type { ProposalStage } from "@/lib/proposal-lifecycle"

export interface LiveProposal {
  id: string
  title: string
  description: string
  category: string
  upvotes: number
  downvotes: number
  authorName: string
  createdAt: string
  status: string
  stage: ProposalStage
  views: number
  comments: number
  qualityScore?: number
}

interface LiveProposals {
  proposals: LiveProposal[]
  total: number
  countByCategory: Record<string, number>
  loading: boolean
}

/** Proposals stored in the database. `null` params skip the request. */
export function useLiveProposals(params: { sort?: "hot" | "new"; limit?: number; category?: string } | null): LiveProposals {
  const [state, setState] = useState<LiveProposals>({ proposals: [], total: 0, countByCategory: {}, loading: params !== null })
  const key = params ? JSON.stringify(params) : null

  useEffect(() => {
    if (!key) return
    const p = JSON.parse(key) as { sort?: string; limit?: number; category?: string }
    const qs = new URLSearchParams()
    if (p.sort) qs.set("sort", p.sort)
    if (p.limit) qs.set("limit", String(p.limit))
    if (p.category) qs.set("category", p.category)
    let cancelled = false
    fetch(`/api/proposals?${qs}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        if (cancelled) return
        setState({
          proposals: (d.proposals ?? []).map((x: Omit<LiveProposal, "qualityScore"> & { qualityScore: number | null }) => ({ ...x, qualityScore: x.qualityScore ?? undefined })),
          total: d.total ?? 0,
          countByCategory: d.countByCategory ?? {},
          loading: false,
        })
      })
      .catch(() => { if (!cancelled) setState((s) => ({ ...s, loading: false })) })
    return () => { cancelled = true }
  }, [key])

  return state
}
