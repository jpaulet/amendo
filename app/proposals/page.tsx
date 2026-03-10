"use client"

import { useState, useEffect } from "react"
import { ProposalCard } from "@/components/proposal-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { categories } from "@/lib/categories"
import { useI18n } from "@/lib/i18n/provider"
import { useAuthGate } from "@/components/auth-gate"
import { Search, SlidersHorizontal, TrendingUp, Clock, Star, Loader2, Plus } from "lucide-react"
import Link from "next/link"
import { useAdmin } from "@/components/admin-provider"

type SortMode = "hot" | "new" | "top"

interface Proposal {
  id: string
  title: string
  description: string
  category: string
  upvotes: number
  downvotes: number
  author: string
  createdAt: string
  status: string
  views: number
  comments: number
  trending?: boolean
  viral?: boolean
  timeLeft?: string
}

// Fallback data for when API is unavailable
const fallbackProposals: Proposal[] = [
  {
    id: "1", title: "Universal Basic Income Amendment",
    description: "Establish a constitutional right to basic income for all citizens, ensuring economic security and dignity.",
    category: "Economic Policy", upvotes: 1247, downvotes: 89, author: "Sarah Chen",
    createdAt: "2026-02-15", status: "trending", views: 12847, comments: 156, trending: true, viral: false, timeLeft: "23 days left",
  },
  {
    id: "2", title: "Digital Privacy Protection Act",
    description: "Strengthen constitutional protections for digital privacy and data rights in the age of AI and surveillance.",
    category: "Digital Rights & Privacy", upvotes: 892, downvotes: 34, author: "Alex Rodriguez",
    createdAt: "2026-02-14", status: "trending", views: 8934, comments: 89, trending: true, viral: true, timeLeft: "24 days left",
  },
  {
    id: "3", title: "Climate Action Constitutional Mandate",
    description: "Require government action on climate change as a constitutional duty, with enforceable targets.",
    category: "Environmental Protection", upvotes: 756, downvotes: 123, author: "Dr. Emily Watson",
    createdAt: "2026-02-13", status: "trending", views: 6789, comments: 67, trending: false, viral: false, timeLeft: "25 days left",
  },
  {
    id: "4", title: "Healthcare as a Human Right Amendment",
    description: "Establish universal healthcare access as a fundamental constitutional right for all citizens.",
    category: "Healthcare & Wellbeing", upvotes: 423, downvotes: 67, author: "Dr. Maria Santos",
    createdAt: "2026-03-06", status: "active", views: 3456, comments: 34, timeLeft: "29 days left",
  },
  {
    id: "5", title: "Education Funding Equality Act",
    description: "Ensure equal funding for all public schools regardless of local property tax revenues.",
    category: "Education & Research", upvotes: 234, downvotes: 23, author: "Teachers Union",
    createdAt: "2026-03-07", status: "active", views: 2134, comments: 19, timeLeft: "29 days left",
  },
  {
    id: "6", title: "Workers' Right to 4-Day Week",
    description: "Constitutional amendment guaranteeing the right to a maximum 4-day work week for all workers.",
    category: "Labor & Workers' Rights", upvotes: 567, downvotes: 189, author: "Labor Coalition",
    createdAt: "2026-03-01", status: "active", views: 4521, comments: 78, timeLeft: "27 days left",
  },
  {
    id: "7", title: "Transparent Government AI Act",
    description: "Mandate full transparency and human oversight for any AI system used in government decisions.",
    category: "Democratic Governance", upvotes: 345, downvotes: 45, author: "Tech Ethics Board",
    createdAt: "2026-03-04", status: "active", views: 2890, comments: 42, timeLeft: "28 days left",
  },
  {
    id: "8", title: "Right to Internet Access",
    description: "Enshrine high-speed internet access as a constitutional right for all citizens regardless of location.",
    category: "Digital Rights & Privacy", upvotes: 678, downvotes: 56, author: "Digital Rights Org",
    createdAt: "2026-02-28", status: "active", views: 5623, comments: 93, timeLeft: "26 days left",
  },
]

export default function ProposalsPage() {
  const { t } = useI18n()
  const { requireAuth, AuthDialog } = useAuthGate()
  const { isPopulated } = useAdmin()
  const [sortMode, setSortMode] = useState<SortMode>("hot")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [proposals, setProposals] = useState<Proposal[]>(isPopulated ? fallbackProposals : [])
  const [loading, setLoading] = useState(true)

  // React to admin content mode changes
  useEffect(() => {
    setProposals(isPopulated ? fallbackProposals : [])
  }, [isPopulated])

  useEffect(() => {
    async function fetchProposals() {
      if (!isPopulated) { setLoading(false); return }
      try {
        const params = new URLSearchParams()
        if (selectedCategory) params.set("category", selectedCategory)
        if (searchQuery) params.set("search", searchQuery)
        if (sortMode) params.set("sort", sortMode)

        const res = await fetch(`/api/proposals?${params.toString()}`)
        if (res.ok) {
          const data = await res.json()
          if (data.proposals && data.proposals.length > 0) {
            setProposals(data.proposals)
          }
        }
      } catch {
        // Use fallback data on error
      } finally {
        setLoading(false)
      }
    }

    fetchProposals()
  }, [selectedCategory, searchQuery, sortMode])

  const filtered = proposals
    .filter((p) => !selectedCategory || p.category === categories.find((c) => c.id === selectedCategory)?.name)
    .filter((p) => !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortMode === "hot") return (b.upvotes - b.downvotes) * (b.views || 1) - (a.upvotes - a.downvotes) * (a.views || 1)
      if (sortMode === "new") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes)
    })

  const handleNewProposal = () => {
    if (!requireAuth("proposal")) return
    window.location.href = "/proposals/new"
  }

  return (
    <div className="min-h-screen py-8">
      <AuthDialog />
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">Active Proposals</p>
            <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">{t("common.proposals")}</h1>
            <p className="text-muted-foreground">Browse, vote, and discuss constitutional amendments from citizens worldwide.</p>
          </div>
          <Button
            className="bg-foreground text-background hover:bg-foreground/90 shrink-0 cursor-pointer"
            onClick={handleNewProposal}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Proposal
          </Button>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={`${t("common.search")}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Sort */}
          <div className="flex gap-1 bg-muted/50 rounded-lg p-1">
            {([
              { mode: "hot" as SortMode, icon: TrendingUp, label: "Hot" },
              { mode: "new" as SortMode, icon: Clock, label: "New" },
              { mode: "top" as SortMode, icon: Star, label: "Top" },
            ]).map(({ mode, icon: Icon, label }) => (
              <Button
                key={mode}
                variant={sortMode === mode ? "default" : "ghost"}
                size="sm"
                onClick={() => setSortMode(mode)}
                className="text-xs gap-1.5"
              >
                <Icon className="h-3.5 w-3.5" />{label}
              </Button>
            ))}
          </div>
        </div>

        {/* Category filters */}
        <div className="flex gap-2 flex-wrap mb-8">
          <Badge
            variant={selectedCategory === null ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setSelectedCategory(null)}
          >
            All
          </Badge>
          {categories.map((cat) => (
            <Badge
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
            >
              {cat.emoji} {cat.name}
            </Badge>
          ))}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        )}

        {/* Results */}
        {!loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((proposal) => (
              <ProposalCard key={proposal.id} proposal={proposal} />
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-16">
            <SlidersHorizontal className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-heading text-lg font-semibold mb-2">No proposals found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or search query.</p>
          </div>
        )}
      </div>
    </div>
  )
}
