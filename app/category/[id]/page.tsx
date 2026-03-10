"use client"

import Link from "next/link"
import { ProposalCard } from "@/components/proposal-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getCategoryById } from "@/lib/categories"
import { ArrowLeft, ChevronRight, Plus } from "lucide-react"
import { useAdmin } from "@/components/admin-provider"

const mockProposals = [
  {
    id: "1", title: "Universal Basic Income Amendment",
    description: "Establish a constitutional right to basic income for all citizens.",
    category: "Economic Policy", upvotes: 1247, downvotes: 89, author: "Sarah Chen",
    createdAt: "2026-02-15", status: "trending", views: 12847, comments: 156, trending: true, timeLeft: "23 days left",
  },
  {
    id: "2", title: "Digital Privacy Protection Act",
    description: "Strengthen constitutional protections for digital privacy and data rights.",
    category: "Digital Rights & Privacy", upvotes: 892, downvotes: 34, author: "Alex Rodriguez",
    createdAt: "2026-02-14", status: "trending", views: 8934, comments: 89, timeLeft: "24 days left",
  },
]

export default function CategoryPage({ params }: { params: { id: string } }) {
  const { id } = params
  const category = getCategoryById(id)
  const { isPopulated } = useAdmin()
  const proposals = isPopulated ? mockProposals : []

  if (!category) {
    return (
      <div className="min-h-screen py-20 text-center">
        <h1 className="font-heading text-2xl font-bold mb-2">Category not found</h1>
        <Link href="/categories" className="text-primary hover:underline cursor-pointer">Back to categories</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/categories" className="hover:text-primary flex items-center gap-1 cursor-pointer">
            <ArrowLeft className="h-3.5 w-3.5" /> Categories
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>{category.name}</span>
        </div>

        <div className="flex items-start justify-between mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-4xl">{category.emoji}</span>
              <h1 className="font-heading text-3xl md:text-4xl font-bold">{category.name}</h1>
            </div>
            <p className="text-muted-foreground">{category.description}</p>
            <Badge variant="outline" className="mt-2 text-xs">{category.proposals} proposals</Badge>
          </div>
          <Link href="/proposals/new">
            <Button className="bg-foreground text-background hover:bg-foreground/90 shrink-0 cursor-pointer">
              <Plus className="h-4 w-4 mr-2" /> New Proposal
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {proposals.map((proposal) => (
            <ProposalCard key={proposal.id} proposal={proposal} />
          ))}
        </div>

        {proposals.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">No proposals in this category yet.</p>
            <Link href="/proposals/new">
              <Button className="bg-foreground text-background hover:bg-foreground/90 cursor-pointer">
                Be the first to propose
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
