"use client"

import Link from "next/link"
import { ProposalCard } from "@/components/proposal-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getCategoryById } from "@/lib/categories"
import { ArrowLeft, ChevronRight, Plus } from "lucide-react"
import { useAdmin } from "@/components/admin-provider"
import { useLiveProposals } from "@/hooks/use-live-proposals"

const mockProposals = [
  {
    id: "1", title: "Enmienda de Renta Básica Universal",
    description: "Establecer un derecho constitucional a la renta básica para todos los ciudadanos.",
    category: "Política Económica", upvotes: 1247, downvotes: 89, author: "Laura García",
    createdAt: "2026-02-15", status: "trending", views: 12847, comments: 156, trending: true, timeLeft: "23 días",
  },
  {
    id: "2", title: "Ley de Protección de la Privacidad Digital",
    description: "Reforzar las protecciones constitucionales de privacidad digital y derechos de datos.",
    category: "Derechos Digitales", upvotes: 892, downvotes: 34, author: "Alejandro Rodríguez",
    createdAt: "2026-02-14", status: "trending", views: 8934, comments: 89, timeLeft: "24 días",
  },
]

export default function CategoryPage({ params }: { params: { id: string } }) {
  const { id } = params
  const category = getCategoryById(id)
  const { isPopulated } = useAdmin()
  const live = useLiveProposals(category ? { sort: "hot", limit: 50, category: id } : null)
  // Real proposals once the database has any; the demo set only in demo mode.
  const proposals = live.proposals.length ? live.proposals : isPopulated ? mockProposals : []
  const count = live.total || (isPopulated ? category?.proposals ?? 0 : 0)

  if (!category) {
    return (
      <div className="min-h-screen py-20 text-center">
        <h1 className="font-heading text-2xl font-bold mb-2">Categoría no encontrada</h1>
        <Link href="/categories" className="text-primary hover:underline cursor-pointer">Volver a categorías</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/categories" className="hover:text-primary flex items-center gap-1 cursor-pointer">
            <ArrowLeft className="h-3.5 w-3.5" /> Categorías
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
            <Badge variant="outline" className="mt-2 text-xs">{count === 1 ? "1 propuesta" : `${count} propuestas`}</Badge>
          </div>
          <Link href="/proposals/new">
            <Button className="bg-foreground text-background hover:bg-foreground/90 shrink-0 cursor-pointer">
              <Plus className="h-4 w-4 mr-2" /> Nueva propuesta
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
            <p className="text-muted-foreground mb-4">Aún no hay propuestas en esta categoría.</p>
            <Link href="/proposals/new">
              <Button className="bg-foreground text-background hover:bg-foreground/90 cursor-pointer">
                Sé el primero en proponer
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
