"use client"

import { useState, useEffect } from "react"
import { ProposalCard } from "@/components/proposal-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { categories } from "@/lib/categories"
import { useI18n } from "@/lib/i18n/provider"
import { useAuthGate } from "@/components/auth-gate"
import { Search, SlidersHorizontal, TrendingUp, Clock, Star, Loader2, Plus, MessageCircle, Eye } from "lucide-react"
import Link from "next/link"
import { useAdmin } from "@/components/admin-provider"

type SortMode = "hot" | "new" | "top" | "comments" | "views"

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
    id: "1", title: "Enmienda de Renta Básica Universal",
    description: "Establecer un derecho constitucional a la renta básica para todos los ciudadanos, garantizando seguridad económica y dignidad.",
    category: "Política Económica", upvotes: 1247, downvotes: 89, author: "Laura García",
    createdAt: "2026-02-15", status: "trending", views: 12847, comments: 156, trending: true, viral: false, timeLeft: "23 días",
  },
  {
    id: "2", title: "Ley de Protección de la Privacidad Digital",
    description: "Reforzar las protecciones constitucionales de privacidad digital y derechos de datos en la era de la IA y la vigilancia.",
    category: "Derechos Digitales", upvotes: 892, downvotes: 34, author: "Alejandro Rodríguez",
    createdAt: "2026-02-14", status: "trending", views: 8934, comments: 89, trending: true, viral: true, timeLeft: "24 días",
  },
  {
    id: "3", title: "Mandato Constitucional de Acción Climática",
    description: "Exigir acción gubernamental contra el cambio climático como deber constitucional, con objetivos exigibles.",
    category: "Medio Ambiente", upvotes: 756, downvotes: 123, author: "Dra. Elena Martínez",
    createdAt: "2026-02-13", status: "trending", views: 6789, comments: 67, trending: false, viral: false, timeLeft: "25 días",
  },
  {
    id: "4", title: "Enmienda de la Sanidad como Derecho Humano",
    description: "Establecer el acceso universal a la sanidad como derecho fundamental constitucional para todos los ciudadanos.",
    category: "Sanidad", upvotes: 423, downvotes: 67, author: "Dra. María Santos",
    createdAt: "2026-03-06", status: "active", views: 3456, comments: 34, timeLeft: "29 días",
  },
  {
    id: "5", title: "Ley de Igualdad de Financiación Educativa",
    description: "Garantizar financiación equitativa para todos los colegios públicos independientemente de los ingresos fiscales locales.",
    category: "Educación", upvotes: 234, downvotes: 23, author: "Sindicato de Profesores",
    createdAt: "2026-03-07", status: "active", views: 2134, comments: 19, timeLeft: "29 días",
  },
  {
    id: "6", title: "Derecho de los Trabajadores a la Semana de 4 Días",
    description: "Enmienda constitucional que garantice el derecho a una semana laboral máxima de 4 días para todos los trabajadores.",
    category: "Derechos Laborales", upvotes: 567, downvotes: 189, author: "Coalición Laboral",
    createdAt: "2026-03-01", status: "active", views: 4521, comments: 78, timeLeft: "27 días",
  },
  {
    id: "7", title: "Ley de Transparencia en IA Gubernamental",
    description: "Exigir total transparencia y supervisión humana para cualquier sistema de IA usado en decisiones gubernamentales.",
    category: "Gobernanza", upvotes: 345, downvotes: 45, author: "Comité de Ética Tecnológica",
    createdAt: "2026-03-04", status: "active", views: 2890, comments: 42, timeLeft: "28 días",
  },
  {
    id: "8", title: "Derecho al Acceso a Internet",
    description: "Consagrar el acceso a internet de alta velocidad como derecho constitucional para todos los ciudadanos sin importar la ubicación.",
    category: "Derechos Digitales", upvotes: 678, downvotes: 56, author: "Organización de Derechos Digitales",
    createdAt: "2026-02-28", status: "active", views: 5623, comments: 93, timeLeft: "26 días",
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
      if (sortMode === "comments") return (b.comments || 0) - (a.comments || 0)
      if (sortMode === "views") return (b.views || 0) - (a.views || 0)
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
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">Propuestas activas</p>
            <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">{t("common.proposals")}</h1>
            <p className="text-muted-foreground">Explora, vota y debate propuestas legislativas de ciudadanos de toda España.</p>
          </div>
          <Button
            className="bg-foreground text-background hover:bg-foreground/90 shrink-0 cursor-pointer"
            onClick={handleNewProposal}
          >
            <Plus className="h-4 w-4 mr-2" />
            Nueva propuesta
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
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Sort */}
          <div className="flex gap-1 bg-muted/50 rounded-lg p-1">
            {([
              { mode: "hot" as SortMode, icon: TrendingUp, label: "Populares" },
              { mode: "new" as SortMode, icon: Clock, label: "Recientes" },
              { mode: "top" as SortMode, icon: Star, label: "Más votadas" },
              { mode: "comments" as SortMode, icon: MessageCircle, label: "Más comentadas" },
              { mode: "views" as SortMode, icon: Eye, label: "Más vistas" },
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
            Todas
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
            <h3 className="font-heading text-lg font-semibold mb-2">No se encontraron propuestas</h3>
            <p className="text-muted-foreground">Intenta ajustar los filtros o la búsqueda.</p>
          </div>
        )}
      </div>
    </div>
  )
}
