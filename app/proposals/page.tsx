"use client"

import { useState, useEffect } from "react"
import { ProposalCard } from "@/components/proposal-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { categories, categoryLabel } from "@/lib/categories"
import { useI18n } from "@/lib/i18n/provider"
import { useAuthGate } from "@/components/auth-gate"
import { STAGES, STAGE_ORDER, getCurrentSession, getSessionTimeLeft, type ProposalStage } from "@/lib/proposal-lifecycle"
import { getLevelForXP, getXPToNextLevel, REPUTATION_LEVELS } from "@/lib/reputation"
import { useAuth } from "@/components/auth-provider"
import {
  Search, SlidersHorizontal, TrendingUp, Clock, Star, Loader2, Plus,
  MessageCircle, Eye, Lightbulb, FileEdit, FileText, CheckCircle2,
  GitBranch, GitMerge, GitCommit, ArrowRight, Timer, Users, Shield,
  ChevronRight, Zap, Award,
} from "lucide-react"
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
  author?: string
  authorName?: string
  createdAt: string
  status: string
  stage?: ProposalStage
  views?: number
  comments?: number
  trending?: boolean
  viral?: boolean
  timeLeft?: string
  qualityScore?: number
}

// Fallback data with stage assignments
const fallbackProposals: Proposal[] = [
  // Aprobadas
  {
    id: "1", title: "Enmienda de Renta Básica Universal",
    description: "Establecer un derecho constitucional a la renta básica para todos los ciudadanos, garantizando seguridad económica y dignidad.",
    category: "Política Económica", upvotes: 1247, downvotes: 89, authorName: "Laura García",
    createdAt: "2026-01-15", status: "approved", stage: "aprobada", views: 12847, comments: 156, qualityScore: 92,
  },
  // Propuestas
  {
    id: "2", title: "Ley de Protección de la Privacidad Digital",
    description: "Reforzar las protecciones constitucionales de privacidad digital y derechos de datos en la era de la IA y la vigilancia.",
    category: "Derechos Digitales", upvotes: 892, downvotes: 34, authorName: "Alejandro Rodríguez",
    createdAt: "2026-01-14", status: "active", stage: "propuesta", views: 8934, comments: 89, qualityScore: 83,
  },
  {
    id: "8", title: "Derecho al Acceso a Internet",
    description: "Consagrar el acceso a internet de alta velocidad como derecho constitucional para todos los ciudadanos sin importar la ubicación.",
    category: "Derechos Digitales", upvotes: 678, downvotes: 56, authorName: "Organización de Derechos Digitales",
    createdAt: "2026-01-28", status: "active", stage: "propuesta", views: 5623, comments: 93, qualityScore: 79,
  },
  // Borradores
  {
    id: "3", title: "Mandato Constitucional de Acción Climática",
    description: "Exigir acción gubernamental contra el cambio climático como deber constitucional, con objetivos exigibles.",
    category: "Medio Ambiente", upvotes: 756, downvotes: 123, authorName: "Dra. Elena Martínez",
    createdAt: "2026-02-13", status: "active", stage: "borrador", views: 6789, comments: 67, qualityScore: 71,
  },
  {
    id: "6", title: "Derecho de los Trabajadores a la Semana de 4 Días",
    description: "Enmienda constitucional que garantice el derecho a una semana laboral máxima de 4 días para todos los trabajadores.",
    category: "Derechos Laborales", upvotes: 567, downvotes: 189, authorName: "Coalición Laboral",
    createdAt: "2026-02-01", status: "active", stage: "borrador", views: 4521, comments: 78, qualityScore: 66,
  },
  {
    id: "7", title: "Ley de Transparencia en IA Gubernamental",
    description: "Exigir total transparencia y supervisión humana para cualquier sistema de IA usado en decisiones gubernamentales.",
    category: "Gobernanza", upvotes: 345, downvotes: 45, authorName: "Comité de Ética Tecnológica",
    createdAt: "2026-02-04", status: "active", stage: "borrador", views: 2890, comments: 42, qualityScore: 68,
  },
  // Ideas
  {
    id: "4", title: "Enmienda de la Sanidad como Derecho Humano",
    description: "Establecer el acceso universal a la sanidad como derecho fundamental constitucional para todos los ciudadanos.",
    category: "Sanidad", upvotes: 423, downvotes: 67, authorName: "Dra. María Santos",
    createdAt: "2026-03-06", status: "active", stage: "idea", views: 3456, comments: 34, qualityScore: 58,
  },
  {
    id: "5", title: "Ley de Igualdad de Financiación Educativa",
    description: "Garantizar financiación equitativa para todos los colegios públicos independientemente de los ingresos fiscales locales.",
    category: "Educación", upvotes: 234, downvotes: 23, authorName: "Sindicato de Profesores",
    createdAt: "2026-03-07", status: "active", stage: "idea", views: 2134, comments: 19, qualityScore: 55,
  },
  {
    id: "9", title: "Regulación de Alquileres en Zonas Tensionadas",
    description: "Limitar las subidas del alquiler al IPC en municipios donde el precio medio supere el 30% del salario mediano.",
    category: "Política Económica", upvotes: 89, downvotes: 31, authorName: "Colectivo de Inquilinos",
    createdAt: "2026-03-08", status: "active", stage: "idea", views: 1245, comments: 22, qualityScore: 52,
  },
  {
    id: "10", title: "Protección Legal de los Denunciantes de Corrupción",
    description: "Crear un estatuto del denunciante que proteja a trabajadores que reporten irregularidades, con garantías de anonimato.",
    category: "Gobernanza", upvotes: 67, downvotes: 8, authorName: "Transparencia España",
    createdAt: "2026-03-09", status: "active", stage: "idea", views: 890, comments: 11, qualityScore: 60,
  },
  {
    id: "11", title: "Permiso de Paternidad Igualitario e Intransferible",
    description: "Ampliar el permiso de paternidad a 24 semanas equiparándolo al de maternidad, intransferible.",
    category: "Derechos Laborales", upvotes: 45, downvotes: 12, authorName: "Plataforma por la Igualdad",
    createdAt: "2026-03-09", status: "active", stage: "idea", views: 678, comments: 8, qualityScore: 54,
  },
]

// English copy of the demo set: same ids, stages and figures.
const EN_TEXT: Record<string, [string, string, string?]> = {
  "1": ["Universal Basic Income Amendment", "Establish a constitutional right to a basic income for every citizen, guaranteeing economic security and dignity."],
  "2": ["Digital Privacy Protection Act", "Strengthen constitutional protection of digital privacy and data rights in the age of AI and surveillance."],
  "8": ["Right to Internet Access", "Enshrine high-speed internet access as a constitutional right for every citizen, wherever they live.", "Digital Rights Organisation"],
  "3": ["Constitutional Mandate for Climate Action", "Make government action on climate change a constitutional duty, with enforceable targets.", "Dr. Elena Martínez"],
  "6": ["Workers' Right to a 4-Day Week", "A constitutional amendment guaranteeing a maximum 4-day working week for all workers.", "Labour Coalition"],
  "7": ["Government AI Transparency Act", "Require full transparency and human oversight for any AI system used in government decisions.", "Technology Ethics Committee"],
  "4": ["Healthcare as a Human Right Amendment", "Establish universal access to healthcare as a fundamental constitutional right for all citizens.", "Dr. María Santos"],
  "5": ["Equal Education Funding Act", "Guarantee equitable funding for all public schools regardless of local tax revenue.", "Teachers' Union"],
  "9": ["Rent Regulation in High-Pressure Areas", "Cap rent increases at inflation in municipalities where the average rent exceeds 30% of the median salary.", "Tenants' Collective"],
  "10": ["Legal Protection for Corruption Whistleblowers", "Create a whistleblower statute protecting workers who report wrongdoing, with guaranteed anonymity.", "Transparency Spain"],
  "11": ["Equal, Non-Transferable Paternity Leave", "Extend paternity leave to 24 weeks, matching maternity leave, non-transferable.", "Platform for Equality"],
}
const fallbackProposalsEn: Proposal[] = fallbackProposals.map((p) => {
  const e = EN_TEXT[p.id]
  return e ? { ...p, title: e[0], description: e[1], authorName: e[2] ?? p.authorName } : p
})

const STAGE_ICONS = {
  idea: Lightbulb,
  borrador: FileEdit,
  propuesta: FileText,
  aprobada: CheckCircle2,
}

export default function ProposalsPage() {
  const { t, tx, locale } = useI18n()
  const en = locale === "en"
  const demo = en ? fallbackProposalsEn : fallbackProposals
  const { requireAuth, AuthDialog } = useAuthGate()
  const { user } = useAuth()
  const { isPopulated } = useAdmin()
  const [activeStage, setActiveStage] = useState<ProposalStage | "all">("all")
  const [sortMode, setSortMode] = useState<SortMode>("hot")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [proposals, setProposals] = useState<Proposal[]>(isPopulated ? demo : [])
  const [loading, setLoading] = useState(true)

  const session = getCurrentSession()
  const sessionTime = getSessionTimeLeft()
  const userLevel = user ? getLevelForXP(user.xp) : null
  const userProgress = user ? getXPToNextLevel(user.xp) : null

  // Counts per stage
  const stageCounts = {
    all: proposals.length,
    idea: proposals.filter((p) => p.stage === "idea").length,
    borrador: proposals.filter((p) => p.stage === "borrador").length,
    propuesta: proposals.filter((p) => p.stage === "propuesta").length,
    aprobada: proposals.filter((p) => p.stage === "aprobada").length,
  }

  useEffect(() => {
    setProposals(isPopulated ? demo : [])
  }, [isPopulated, en])

  useEffect(() => {
    async function fetchProposals() {
      if (!isPopulated) { setLoading(false); return }
      try {
        const params = new URLSearchParams()
        if (selectedCategory) params.set("category", selectedCategory)
        if (searchQuery) params.set("search", searchQuery)
        if (sortMode) params.set("sort", sortMode)
        if (activeStage !== "all") params.set("stage", activeStage)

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
  }, [selectedCategory, searchQuery, sortMode, activeStage])

  const filtered = proposals
    .filter((p) => activeStage === "all" || p.stage === activeStage)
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

        {/* ===== Session banner + git metaphor ===== */}
        <div className="mb-8 rounded-xl border border-border bg-card overflow-hidden">
          <div className="p-5 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <GitBranch className="h-4 w-4 text-muted-foreground" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{tx("Sesión legislativa activa", "Active legislative session")}</span>
                </div>
                <h2 className="font-heading text-xl font-bold flex items-center gap-2">
                  {tx(session.name, session.name.replace("Sesión", "Session"))}
                  <Badge variant="outline" className={`font-mono text-[10px] ${sessionTime.phase === "voting" ? "text-red-500 border-red-300" : "text-emerald-500 border-emerald-300"}`}>
                    {sessionTime.phase === "voting" ? tx("VOTACIÓN FINAL", "FINAL VOTE") : tx("ABIERTA", "OPEN")}
                  </Badge>
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {tx("Las propuestas aprobadas se incorporan al cierre de sesión. Ciclo de 4 meses.", "Approved proposals are merged when the session closes. 4-month cycle.")}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="flex items-center gap-1.5 text-sm font-bold">
                    <Timer className="h-4 w-4 text-amber-500" />
                    <span className={sessionTime.phase === "voting" ? "text-red-500" : ""}>{en ? (sessionTime.phase === "closed" ? "Session closed" : sessionTime.phase === "voting" ? `${sessionTime.days} days to final vote` : `${sessionTime.days} days left`) : sessionTime.label}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                    {session.startDate.slice(0, 10)} → {session.endDate.slice(0, 10)}
                  </div>
                </div>
              </div>
            </div>

            {/* Git-like branch visualization */}
            <div className="mt-4 pt-4 border-t border-border/50">
              <div className="flex items-center gap-3 text-xs font-mono overflow-x-auto pb-1">
                <div className="flex items-center gap-1.5 text-emerald-500 shrink-0">
                  <GitCommit className="h-3.5 w-3.5" />
                  <span className="font-semibold">main</span>
                  <span className="text-muted-foreground">— {tx("legislación vigente", "law in force")}</span>
                </div>
                <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                <div className="flex items-center gap-1.5 text-blue-500 shrink-0">
                  <GitBranch className="h-3.5 w-3.5" />
                  <span className="font-semibold">session/{session.code}</span>
                  <span className="text-muted-foreground">— {en ? `${stageCounts.aprobada} approved, pending merge` : `${stageCounts.aprobada} aprobada${stageCounts.aprobada !== 1 ? "s" : ""} pendientes de merge`}</span>
                </div>
                {stageCounts.aprobada > 0 && (
                  <>
                    <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                    <div className="flex items-center gap-1.5 text-purple-500 shrink-0">
                      <GitMerge className="h-3.5 w-3.5" />
                      <span>PR #{session.code}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Stage pipeline visualization */}
          <div className="border-t border-border bg-muted/30 px-5 md:px-6 py-3">
            <div className="flex items-center justify-between gap-2 overflow-x-auto">
              {STAGE_ORDER.map((stageId, i) => {
                const config = STAGES[stageId]
                const Icon = STAGE_ICONS[stageId]
                const count = stageCounts[stageId]
                return (
                  <div key={stageId} className="flex items-center gap-2 shrink-0">
                    {i > 0 && (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <ChevronRight className="h-3.5 w-3.5" />
                      </div>
                    )}
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${config.bgColor} ${config.color} border ${config.borderColor}`}>
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tx(config.label, config.labelEn)}</span>
                      <span className="font-mono font-bold ml-0.5">{count}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* ===== Header ===== */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">{t("common.proposals")}</h1>
            <p className="text-muted-foreground">{tx("Explora, debate y vota propuestas. Cada idea puede convertirse en un texto claro y bien argumentado.", "Explore, debate and vote on proposals. Any idea can become a clear, well-argued text.")}</p>
          </div>
          <Button
            className="bg-foreground text-background hover:bg-foreground/90 shrink-0 cursor-pointer"
            onClick={handleNewProposal}
          >
            <Plus className="h-4 w-4 mr-2" />
            {tx("Nueva idea", "New idea")}
          </Button>
        </div>

        {/* ===== User reputation bar (if logged in) ===== */}
        {user && userLevel && userProgress && (
          <div className="mb-6 p-4 rounded-xl border border-border bg-card flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg bg-muted ${userLevel.color}`}>
                <Award className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">{en ? userLevel.nameEn ?? userLevel.name : userLevel.name}</div>
                <div className="text-[10px] text-muted-foreground font-mono">{tx("Nivel", "Level")} {userLevel.level} — {user.xp} XP</div>
              </div>
            </div>
            {userProgress.next && (
              <div className="flex-1 min-w-[120px]">
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${userProgress.progress}%` }} />
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5 font-mono">
                  {userProgress.remaining} XP {tx("para", "to")} {en ? userProgress.next.nameEn ?? userProgress.next.name : userProgress.next.name}
                </div>
              </div>
            )}
            <div className="flex gap-1.5 flex-wrap">
              {(en ? userLevel.privilegesEn ?? userLevel.privileges : userLevel.privileges).slice(0, 2).map((p) => (
                <Badge key={p} variant="outline" className="text-[10px]">{p}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* ===== Stage tabs ===== */}
        <div className="flex gap-1.5 mb-6 overflow-x-auto pb-1">
          <Button
            variant={activeStage === "all" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveStage("all")}
            className="text-xs gap-1.5 shrink-0"
          >
            {tx("Todas", "All")} <span className="font-mono opacity-70">{stageCounts.all}</span>
          </Button>
          {STAGE_ORDER.map((stageId) => {
            const config = STAGES[stageId]
            const Icon = STAGE_ICONS[stageId]
            return (
              <Button
                key={stageId}
                variant={activeStage === stageId ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveStage(stageId)}
                className={`text-xs gap-1.5 shrink-0 ${activeStage === stageId ? "" : config.color}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tx(config.label, config.labelEn)}
                <span className="font-mono opacity-70">{stageCounts[stageId]}</span>
              </Button>
            )
          })}
        </div>

        {/* ===== Stage info banner ===== */}
        {activeStage !== "all" && (
          <div className={`mb-6 p-4 rounded-xl border ${STAGES[activeStage].borderColor} ${STAGES[activeStage].bgColor}`}>
            <div className="flex items-start gap-3">
              {(() => { const Icon = STAGE_ICONS[activeStage]; return <Icon className={`h-5 w-5 mt-0.5 ${STAGES[activeStage].color}`} /> })()}
              <div>
                <h3 className={`font-semibold text-sm ${STAGES[activeStage].color}`}>{tx(STAGES[activeStage].label, STAGES[activeStage].labelEn)}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{tx(STAGES[activeStage].description, STAGES[activeStage].descriptionEn)}</p>
                <div className="flex gap-3 mt-2 text-[10px] font-mono text-muted-foreground">
                  <span>{tx("Min. votos", "Min. votes")}: {STAGES[activeStage].minUpvotes}+</span>
                  <span>{tx("Aprobación", "Approval")}: ≥{STAGES[activeStage].minApproval}%</span>
                  <span>{tx("Participantes", "Participants")}: {STAGES[activeStage].minCommenters}+</span>
                  <span>{tx("Calidad IA", "AI quality")}: ≥{STAGES[activeStage].minQualityScore}</span>
                  {STAGES[activeStage].minDaysInStage > 0 && <span>{tx("Min. días", "Min. days")}: {STAGES[activeStage].minDaysInStage}</span>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== Controls ===== */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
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
          <div className="flex gap-1 bg-muted/50 rounded-lg p-1">
            {([
              { mode: "hot" as SortMode, icon: TrendingUp, label: tx("Populares", "Popular") },
              { mode: "new" as SortMode, icon: Clock, label: tx("Recientes", "Newest") },
              { mode: "top" as SortMode, icon: Star, label: tx("Más votadas", "Most voted") },
              { mode: "comments" as SortMode, icon: MessageCircle, label: tx("Comentadas", "Most discussed") },
              { mode: "views" as SortMode, icon: Eye, label: tx("Vistas", "Most viewed") },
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
            {tx("Todas", "All")}
          </Badge>
          {categories.map((cat) => (
            <Badge
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
            >
              {cat.emoji} {en ? cat.nameEn : cat.name}
            </Badge>
          ))}
        </div>

        {/* Loading */}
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
            <h3 className="font-heading text-lg font-semibold mb-2">{tx("No se encontraron propuestas", "No proposals found")}</h3>
            <p className="text-muted-foreground mb-4">{tx("Intenta ajustar los filtros o la búsqueda.", "Try adjusting the filters or your search.")}</p>
            {activeStage === "idea" && (
              <Button onClick={handleNewProposal} className="cursor-pointer">
                <Plus className="h-4 w-4 mr-2" /> {tx("Crear la primera idea", "Create the first idea")}
              </Button>
            )}
          </div>
        )}

        {/* ===== How the lifecycle works (bottom) ===== */}
        <div className="mt-16 border-t border-border pt-12">
          <h2 className="font-heading text-2xl font-bold mb-2">{tx("Cómo funciona el ciclo legislativo", "How the legislative cycle works")}</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">
            {tx("Similar a cómo funcionan los proyectos de código abierto: cada propuesta es como un commit que debe pasar por revisión antes de incorporarse a la rama principal.", "Much like open-source projects: each proposal is like a commit that must pass review before it is merged into the main branch.")}
          </p>

          <div className="grid md:grid-cols-4 gap-4">
            {STAGE_ORDER.map((stageId, i) => {
              const config = STAGES[stageId]
              const Icon = STAGE_ICONS[stageId]
              const nextStage = i < STAGE_ORDER.length - 1 ? STAGES[STAGE_ORDER[i + 1]] : null
              return (
                <Card key={stageId} className={`relative ${config.borderColor} border`}>
                  <CardContent className="p-5">
                    <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${config.bgColor} ${config.color} mb-3`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading font-bold text-sm mb-1">{tx(config.label, config.labelEn)}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-3">{tx(config.description, config.descriptionEn)}</p>
                    {nextStage && (
                      <div className="text-[10px] font-mono text-muted-foreground space-y-0.5 pt-3 border-t border-border/50">
                        <div className="font-semibold mb-1">{tx("Para avanzar a", "To advance to")} {tx(nextStage.label, nextStage.labelEn)}:</div>
                        <div>≥ {config.minUpvotes} {tx("votos positivos", "upvotes")}</div>
                        <div>≥ {config.minApproval}% {tx("aprobación", "approval")}</div>
                        <div>≥ {config.minCommenters} {tx("participantes", "participants")}</div>
                        <div>≥ {config.minQualityScore} {tx("calidad (IA)", "quality (AI)")}</div>
                        {config.minDaysInStage > 0 && <div>≥ {config.minDaysInStage} {tx("días en fase", "days in stage")}</div>}
                      </div>
                    )}
                    {!nextStage && (
                      <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 pt-3 border-t border-border/50">
                        <GitMerge className="h-3 w-3 inline mr-1" />
                        {tx("Se incorpora a main al cierre de sesión", "Merged into main when the session closes")}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Session explanation */}
          <div className="mt-8 p-6 rounded-xl border border-border bg-muted/30">
            <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-2">
              <GitBranch className="h-4 w-4" /> Sesiones legislativas — el ciclo de 4 meses
            </h3>
            <div className="grid md:grid-cols-3 gap-4 text-xs text-muted-foreground">
              <div>
                <div className="font-semibold text-foreground mb-1">Sesión 1 (Ene–Abr)</div>
                <p>Primer ciclo del año. Las propuestas se debaten, enriquecen y votan. Al cierre, las aprobadas se incorporan.</p>
              </div>
              <div>
                <div className="font-semibold text-foreground mb-1">Sesión 2 (May–Ago)</div>
                <p>Las ideas que no alcanzaron el umbral pueden continuar. Nuevas ideas se incorporan al proceso.</p>
              </div>
              <div>
                <div className="font-semibold text-foreground mb-1">Sesión 3 (Sep–Dic)</div>
                <p>Último ciclo. Al cierre se genera el informe anual con todas las propuestas incorporadas a main.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
