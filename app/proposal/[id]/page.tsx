"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuthGate } from "@/components/auth-gate"
import {
  ThumbsUp, ThumbsDown, MessageCircle, Share2, Clock, Eye,
  ArrowLeft, Shield, FileText, ChevronRight, Loader2,
  Target, TrendingUp, Scale, AlertTriangle, Lightbulb,
  GitBranch, GitMerge, GitPullRequest, CheckCircle2, XCircle,
  Tag, Users, BarChart3, Sparkles, ExternalLink, Plus, Minus,
  ChevronDown, Star, Info,
} from "lucide-react"
import { useAdmin } from "@/components/admin-provider"

// ─── Types ──────────────────────────────────

interface Comment {
  id: string
  author: string
  text: string
  time: string
  upvotes: number
  aiSuggestion?: AISuggestion | null
}

interface AISuggestion {
  status: "pending" | "accepted" | "rejected"
  targetSection: string
  diff: { type: "add" | "remove" | "context"; text: string }[]
  summary: string
  acceptedBy?: string
  acceptedAt?: string
}

interface LegalConflict {
  law: string
  article: string
  description: string
  severity: "alta" | "media" | "baja"
}

interface ProposalMeta {
  objectives: string[]
  roadmap: { phase: string; description: string; timeline: string }[]
  kpis: { metric: string; target: string; current?: string }[]
  legalConflicts: LegalConflict[]
  qualityScore: number
  labels: string[]
  similarProposals: { id: string; title: string; similarity: number }[]
  legalModifications: { law: string; article: string; action: "modificar" | "añadir" | "derogar"; description: string }[]
  supportGroups: string[]
  estimatedImpact: string
  constitutionalCompatibility: number
  contributors: { name: string; type: "autor" | "enmienda" | "comentario"; date: string }[]
}

interface ProposalData {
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
  timeLeft?: string
  legalText: string
  country: string
  meta: ProposalMeta
}

// ─── Fallback Data ──────────────────────────

const fallbackMeta: ProposalMeta = {
  objectives: [
    "Garantizar un ingreso mínimo vital para todos los ciudadanos mayores de 18 años",
    "Reducir la tasa de pobreza severa en un 60% en 5 años",
    "Simplificar el sistema de prestaciones sociales actual",
    "Fomentar la actividad económica mediante la seguridad financiera básica",
  ],
  roadmap: [
    { phase: "Fase 1 — Diseño", description: "Estudio de viabilidad económica y definición de umbrales", timeline: "6 meses" },
    { phase: "Fase 2 — Piloto", description: "Programa piloto en 3 CC.AA. con 50.000 beneficiarios", timeline: "12 meses" },
    { phase: "Fase 3 — Expansión", description: "Extensión progresiva a todo el territorio nacional", timeline: "18 meses" },
    { phase: "Fase 4 — Consolidación", description: "Evaluación de impacto y ajuste de parámetros", timeline: "24 meses" },
  ],
  kpis: [
    { metric: "Tasa de pobreza severa", target: "< 5%", current: "12.4%" },
    { metric: "Cobertura poblacional", target: "100%", current: "0%" },
    { metric: "Coste anual estimado", target: "< 2% PIB", current: "N/A" },
    { metric: "Índice de satisfacción ciudadana", target: "> 70%", current: "N/A" },
  ],
  legalConflicts: [
    { law: "Ley 19/2021", article: "Art. 3-7", description: "Conflicto con el Ingreso Mínimo Vital existente — requiere derogación parcial o integración", severity: "alta" },
    { law: "Ley 58/2003 (LGT)", article: "Art. 17", description: "La inembargabilidad de la RBU requiere modificar los umbrales de embargo fiscal", severity: "media" },
    { law: "RD Legislativo 8/2015", article: "Art. 274", description: "Interacción con prestaciones por desempleo durante el período de transición", severity: "media" },
  ],
  qualityScore: 78,
  labels: ["Política social", "Fiscalidad", "Estado del bienestar", "Redistribución"],
  similarProposals: [
    { id: "4", title: "Enmienda de la Sanidad como Derecho Humano", similarity: 72 },
    { id: "5", title: "Ley de Igualdad de Financiación Educativa", similarity: 58 },
  ],
  legalModifications: [
    { law: "Constitución Española", article: "Art. 41", action: "modificar", description: "Añadir la renta básica como derecho dentro del régimen público de Seguridad Social" },
    { law: "Ley 19/2021 (IMV)", article: "Disposición derogatoria", action: "derogar", description: "Integrar el Ingreso Mínimo Vital en el nuevo programa de RBU" },
    { law: "Ley General Tributaria", article: "Art. 169", action: "modificar", description: "Declarar inembargable la cuantía de RBU" },
    { law: "Estatuto de los Trabajadores", article: "Art. 26", action: "añadir", description: "Compatibilidad de la RBU con cualquier relación laboral" },
  ],
  supportGroups: ["Cáritas", "Oxfam Intermón", "UGT", "CCOO", "Red Europea contra la Pobreza", "Economistas sin Fronteras"],
  estimatedImpact: "Se estima que beneficiaría directamente a 4,5 millones de personas en situación de pobreza. El coste fiscal estimado es de 20.000-25.000M€ anuales (≈1,7% del PIB), financiable mediante reformas fiscales progresivas. Estudios piloto en Finlandia y Kenia muestran mejoras en salud mental, emprendimiento y participación social.",
  constitutionalCompatibility: 0.72,
  contributors: [
    { name: "Laura García", type: "autor", date: "15 Feb 2026" },
    { name: "Carlos Ruiz", type: "enmienda", date: "20 Feb 2026" },
    { name: "Ana Torres", type: "comentario", date: "08 Mar 2026" },
  ],
}

const fallbackProposal: ProposalData = {
  id: "1",
  title: "Enmienda de Renta Básica Universal",
  description: "Establecer un derecho constitucional a la renta básica para todos los ciudadanos, garantizando la seguridad económica y la dignidad de todas las personas independientemente de su situación laboral.",
  category: "Política Económica",
  upvotes: 1247,
  downvotes: 89,
  author: "Laura García",
  createdAt: "2026-02-15",
  status: "trending",
  views: 12847,
  comments: 156,
  timeLeft: "23 días restantes",
  legalText: `SECCIÓN 1. Todo ciudadano tendrá derecho a recibir una renta básica suficiente para cubrir las necesidades fundamentales, incluyendo alimentación, vivienda, sanidad y educación.

SECCIÓN 2. El órgano legislativo establecerá y financiará un programa de Renta Básica Universal en el plazo de dos años desde la ratificación, fijando el nivel de renta básica en no menos del umbral nacional de pobreza.

SECCIÓN 3. La renta básica será incondicional, no retirable y no afectará a la elegibilidad para otros programas sociales durante un período de transición de cinco años.

SECCIÓN 4. Esta enmienda se aplicará mediante la legislación apropiada y se financiará a través de una fiscalidad progresiva según determine el órgano legislativo.`,
  country: "ES",
  meta: fallbackMeta,
}

const fallbackComments: Comment[] = [
  {
    id: "1", author: "María López",
    text: "Esto es exactamente lo que necesitamos. El sistema actual deja a demasiada gente atrás. Sin embargo, creo que la Sección 1 debería especificar que también cubre a residentes legales, no solo ciudadanos.",
    time: "hace 2 horas", upvotes: 23,
    aiSuggestion: {
      status: "accepted",
      targetSection: "SECCIÓN 1",
      summary: "Ampliar cobertura a residentes legales además de ciudadanos",
      diff: [
        { type: "remove", text: "SECCIÓN 1. Todo ciudadano tendrá derecho a recibir una renta básica suficiente para cubrir las necesidades fundamentales, incluyendo alimentación, vivienda, sanidad y educación." },
        { type: "add", text: "SECCIÓN 1. Todo ciudadano y residente legal tendrá derecho a recibir una renta básica suficiente para cubrir las necesidades fundamentales, incluyendo alimentación, vivienda, sanidad y educación." },
      ],
      acceptedBy: "Laura García",
      acceptedAt: "hace 1 hora",
    },
  },
  {
    id: "2", author: "Carlos Ruiz",
    text: "Apoyo la intención, pero la Sección 3 necesita más detalle sobre los mecanismos del período de transición. ¿Qué pasa con las personas que ya cobran el IMV?",
    time: "hace 5 horas", upvotes: 15,
    aiSuggestion: {
      status: "pending",
      targetSection: "SECCIÓN 3",
      summary: "Detallar el mecanismo de transición para beneficiarios actuales del IMV",
      diff: [
        { type: "context", text: "SECCIÓN 3. La renta básica será incondicional, no retirable y no afectará a la elegibilidad para otros programas sociales durante un período de transición de cinco años." },
        { type: "add", text: "Durante el período de transición, los beneficiarios actuales del Ingreso Mínimo Vital (Ley 19/2021) percibirán la cuantía mayor entre la RBU y su prestación vigente, procediendo a la integración gradual de ambos sistemas." },
      ],
    },
  },
  {
    id: "3", author: "Ana Torres",
    text: "¿Cómo interactuaría esto con las prestaciones por desempleo existentes? El texto legal debería abordar eso.",
    time: "hace 1 día", upvotes: 8,
    aiSuggestion: null,
  },
]

const emptyProposal: ProposalData = {
  id: "0", title: "Propuesta no encontrada", description: "Esta propuesta aún no existe.",
  category: "", upvotes: 0, downvotes: 0, author: "", createdAt: "", status: "draft",
  views: 0, comments: 0, legalText: "", country: "",
  meta: { objectives: [], roadmap: [], kpis: [], legalConflicts: [], qualityScore: 0, labels: [], similarProposals: [], legalModifications: [], supportGroups: [], estimatedImpact: "", constitutionalCompatibility: 0, contributors: [] },
}

// ─── Diff View Component ────────────────────

function MiniDiff({ diff }: { diff: AISuggestion["diff"] }) {
  return (
    <div className="font-mono text-xs leading-relaxed rounded-lg overflow-hidden border border-border bg-gray-950">
      <div className="p-2.5 space-y-0">
        {diff.map((line, i) => (
          <div
            key={i}
            className={`px-2.5 py-0.5 rounded-sm ${
              line.type === "add"
                ? "bg-green-950/60 text-green-300 border-l-2 border-green-500"
                : line.type === "remove"
                ? "bg-red-950/60 text-red-300 border-l-2 border-red-500 line-through decoration-red-500/40"
                : "text-gray-400 border-l-2 border-gray-700"
            }`}
          >
            <span className="select-none mr-1.5 opacity-60">
              {line.type === "add" ? "+" : line.type === "remove" ? "−" : " "}
            </span>
            {line.text}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Quality Score Ring ─────────────────────

function QualityRing({ score }: { score: number }) {
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 70 ? "text-green-500" : score >= 40 ? "text-amber-500" : "text-red-500"

  return (
    <div className="relative w-16 h-16">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={radius} fill="none" stroke="currentColor" strokeWidth="4" className="text-muted/30" />
        <circle cx="32" cy="32" r={radius} fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className={color} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-heading font-bold text-sm">{score}</span>
      </div>
    </div>
  )
}

// ─── Main Page ──────────────────────────────

export default function ProposalDetailPage({ params }: { params: { id: string } }) {
  const { id } = params
  const { isPopulated } = useAdmin()
  const [proposal, setProposal] = useState<ProposalData>(isPopulated ? fallbackProposal : emptyProposal)
  const [commentsList, setCommentsList] = useState<Comment[]>(isPopulated ? fallbackComments : [])
  const [userVote, setUserVote] = useState<"up" | "down" | null>(null)
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState("")
  const [submittingComment, setSubmittingComment] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [analyzingComment, setAnalyzingComment] = useState(false)
  const { requireAuth, AuthDialog } = useAuthGate()

  useEffect(() => {
    async function fetchProposal() {
      try {
        const res = await fetch(`/api/proposals/${id}`)
        if (res.ok) {
          const data = await res.json()
          if (data.proposal) setProposal({ ...fallbackProposal, ...data.proposal })
          if (data.comments) setCommentsList(data.comments)
        }
      } catch {
        // fallback
      } finally {
        setLoading(false)
      }
    }
    fetchProposal()
  }, [id])

  const handleVote = async (direction: "up" | "down") => {
    if (!requireAuth("vote")) return
    const newVote = userVote === direction ? null : direction
    setUserVote(newVote)
    if (newVote) {
      try {
        await fetch("/api/votes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ proposalId: id, voteType: newVote === "up" ? "SUPPORT" : "OPPOSE" }),
        })
      } catch { /* optimistic */ }
    }
  }

  const handlePostComment = async () => {
    if (!requireAuth("comment")) return
    if (!newComment.trim()) return
    setSubmittingComment(true)
    setAnalyzingComment(true)

    // Simulate AI analysis of the comment
    const commentText = newComment
    const commentId = String(Date.now())

    // Add comment optimistically
    const newCommentObj: Comment = {
      id: commentId,
      author: "Tú",
      text: commentText,
      time: "Ahora mismo",
      upvotes: 0,
      aiSuggestion: null,
    }
    setCommentsList((prev) => [...prev, newCommentObj])
    setNewComment("")
    setSubmittingComment(false)

    // Simulate AI analyzing the comment for potential PR suggestion
    setTimeout(() => {
      // Only generate AI suggestion if comment seems to suggest a change
      const suggestsChange = /debería|necesita|falta|añadir|cambiar|modificar|incluir|eliminar|propongo|sugiero/i.test(commentText)
      if (suggestsChange) {
        setCommentsList((prev) =>
          prev.map((c) =>
            c.id === commentId
              ? {
                  ...c,
                  aiSuggestion: {
                    status: "pending" as const,
                    targetSection: "SECCIÓN 1",
                    summary: "Sugerencia generada por IA basada en tu comentario",
                    diff: [
                      { type: "context" as const, text: "SECCIÓN 1. Todo ciudadano tendrá derecho a recibir una renta básica..." },
                      { type: "add" as const, text: `[Modificación sugerida basada en comentario de Tú]` },
                    ],
                  },
                }
              : c
          )
        )
      }
      setAnalyzingComment(false)
    }, 2500)

    try {
      await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proposalId: id, text: commentText }),
      })
    } catch { /* already added optimistically */ }
  }

  const handleAcceptSuggestion = (commentId: string) => {
    setCommentsList((prev) =>
      prev.map((c) =>
        c.id === commentId && c.aiSuggestion
          ? { ...c, aiSuggestion: { ...c.aiSuggestion, status: "accepted" as const, acceptedBy: "Tú", acceptedAt: "Ahora mismo" } }
          : c
      )
    )
  }

  const handleRejectSuggestion = (commentId: string) => {
    setCommentsList((prev) =>
      prev.map((c) =>
        c.id === commentId && c.aiSuggestion
          ? { ...c, aiSuggestion: { ...c.aiSuggestion, status: "rejected" as const } }
          : c
      )
    )
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setLinkCopied(true)
    setTimeout(() => setLinkCopied(false), 2000)
  }

  const netVotes = proposal.upvotes - proposal.downvotes
  const totalVotes = proposal.upvotes + proposal.downvotes
  const upvotePercentage = totalVotes > 0 ? (proposal.upvotes / totalVotes) * 100 : 0
  const meta = proposal.meta

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8">
      <AuthDialog />
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/proposals" className="hover:text-primary flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Propuestas
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate">{proposal.title}</span>
        </div>

        {/* ═══════════ TWO-COLUMN LAYOUT ═══════════ */}
        <div className="grid lg:grid-cols-[1fr_380px] gap-8">

          {/* ─── LEFT COLUMN: Main content ─── */}
          <div className="space-y-6 min-w-0">

            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <Badge variant="secondary">{proposal.category}</Badge>
                {proposal.status === "trending" && <Badge className="bg-orange-500 text-white text-xs">Tendencia</Badge>}
                {proposal.timeLeft && (
                  <Badge variant="outline" className="text-xs text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-700">
                    <Clock className="h-3 w-3 mr-1" />{proposal.timeLeft}
                  </Badge>
                )}
              </div>
              <h1 className="font-heading text-2xl md:text-3xl font-bold mb-3">{proposal.title}</h1>
              <p className="text-muted-foreground leading-relaxed">{proposal.description}</p>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-4">
                <div className="flex items-center gap-1.5">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">{(proposal.author || "A").charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span>{proposal.author || "Anónimo"}</span>
                </div>
                <div className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{proposal.views.toLocaleString()}</div>
                <div className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" />{commentsList.length}</div>
                <div className="flex items-center gap-1"><GitBranch className="h-3.5 w-3.5" />{commentsList.filter(c => c.aiSuggestion).length} PRs</div>
              </div>
            </div>

            {/* Voting Panel */}
            <Card className="border-primary/20">
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-muted/50 rounded-full p-1 gap-1">
                      <Button
                        variant="ghost" size="sm" onClick={() => handleVote("up")}
                        className={`h-10 px-4 rounded-full text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 ${userVote === "up" ? "!bg-green-600 !text-white hover:!bg-green-700" : ""}`}
                      >
                        <ThumbsUp className="h-4 w-4 mr-2" /> Apoyar ({proposal.upvotes})
                      </Button>
                      <Button
                        variant="ghost" size="sm" onClick={() => handleVote("down")}
                        className={`h-10 px-4 rounded-full text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 ${userVote === "down" ? "!bg-red-600 !text-white hover:!bg-red-700" : ""}`}
                      >
                        <ThumbsDown className="h-4 w-4 mr-2" /> Rechazar ({proposal.downvotes})
                      </Button>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-heading font-bold text-primary">+{netVotes}</div>
                      <div className="text-[10px] text-muted-foreground">votos netos</div>
                    </div>
                  </div>
                  <div className="relative flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setShareOpen(!shareOpen)}>
                      <Share2 className="h-4 w-4 mr-1" /> Compartir
                    </Button>
                    {shareOpen && (
                      <div className="absolute top-full right-0 mt-2 bg-background border border-border rounded-lg shadow-lg z-50 py-2 min-w-[200px]">
                        {[
                          { label: "Twitter / X", onClick: () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(proposal.title)}&url=${encodeURIComponent(window.location.href)}`, "_blank") },
                          { label: "WhatsApp", onClick: () => window.open(`https://wa.me/?text=${encodeURIComponent(proposal.title + ' ' + window.location.href)}`, "_blank") },
                          { label: "Telegram", onClick: () => window.open(`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(proposal.title)}`, "_blank") },
                          { label: linkCopied ? "Enlace copiado" : "Copiar enlace", onClick: handleCopyLink },
                        ].map((item) => (
                          <button key={item.label} className="w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors cursor-pointer" onClick={() => { item.onClick(); if (item.label !== "Copiar enlace" && !linkCopied) setShareOpen(false) }}>
                            {item.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Tasa de aprobación</span>
                    <span>{upvotePercentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-gradient-to-r from-brand-green to-emerald-400 h-2 rounded-full transition-all" style={{ width: `${upvotePercentage}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> Verificado y seguro</span>
                    <span>{totalVotes.toLocaleString()} votos totales</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Legal Text */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="font-heading flex items-center gap-2 text-lg">
                  <FileText className="h-5 w-5 text-primary" /> Texto legal oficial
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 p-5 rounded-lg font-mono text-sm whitespace-pre-line border-l-4 border-primary leading-relaxed">
                  {proposal.legalText}
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <Info className="h-3.5 w-3.5 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    Generado por IA · Marco jurídico español · Texto para debate ciudadano
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* ─── Comments + AI PRs ─── */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-heading flex items-center gap-2 text-lg">
                    <MessageCircle className="h-5 w-5 text-primary" /> Debate y enmiendas ({commentsList.length})
                  </CardTitle>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <GitPullRequest className="h-3.5 w-3.5" />
                    {commentsList.filter(c => c.aiSuggestion?.status === "pending").length} PRs pendientes
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* AI analysis info */}
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-primary/5 border border-primary/10 text-xs text-muted-foreground">
                  <Sparkles className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground text-sm mb-0.5">Comentarios inteligentes</p>
                    <p>La IA analiza cada comentario y sugiere modificaciones al texto legal cuando detecta propuestas de cambio. El autor puede aceptar o rechazar cada sugerencia, similar a un Pull Request en GitHub.</p>
                  </div>
                </div>

                {commentsList.map((comment) => (
                  <div key={comment.id} className="border border-border rounded-xl overflow-hidden">
                    {/* Comment body */}
                    <div className="flex gap-3 p-4">
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarFallback className="text-xs bg-primary/10 text-primary">{(comment.author || "A").charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold text-sm">{comment.author || "Anónimo"}</span>
                          <span className="text-[10px] text-muted-foreground">{comment.time}</span>
                          {comment.aiSuggestion && (
                            <Badge variant="outline" className={`text-[10px] ${
                              comment.aiSuggestion.status === "accepted" ? "border-green-300 text-green-700 dark:text-green-400" :
                              comment.aiSuggestion.status === "rejected" ? "border-red-300 text-red-700 dark:text-red-400" :
                              "border-amber-300 text-amber-700 dark:text-amber-400"
                            }`}>
                              <GitPullRequest className="h-3 w-3 mr-1" />
                              {comment.aiSuggestion.status === "accepted" ? "PR aceptado" :
                               comment.aiSuggestion.status === "rejected" ? "PR rechazado" : "PR pendiente"}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{comment.text}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Button variant="ghost" size="sm" className="h-6 text-xs text-green-700 dark:text-green-400">
                            <ThumbsUp className="h-3 w-3 mr-1" />{comment.upvotes}
                          </Button>
                          <Button variant="ghost" size="sm" className="h-6 text-xs">Responder</Button>
                        </div>
                      </div>
                    </div>

                    {/* AI Suggestion / PR */}
                    {comment.aiSuggestion && (
                      <div className={`border-t px-4 py-3 ${
                        comment.aiSuggestion.status === "accepted" ? "bg-green-50/50 dark:bg-green-900/10 border-green-200 dark:border-green-800/30" :
                        comment.aiSuggestion.status === "rejected" ? "bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-800/30" :
                        "bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800/30"
                      }`}>
                        <div className="flex items-start gap-2.5 mb-2.5">
                          <GitMerge className={`h-4 w-4 flex-shrink-0 mt-0.5 ${
                            comment.aiSuggestion.status === "accepted" ? "text-green-600" :
                            comment.aiSuggestion.status === "rejected" ? "text-red-600" : "text-amber-600"
                          }`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <p className="text-xs font-medium">
                                <span className="text-muted-foreground">Sugerencia IA →</span> {comment.aiSuggestion.targetSection}
                              </p>
                              {comment.aiSuggestion.status === "accepted" && (
                                <span className="text-[10px] text-green-600 dark:text-green-400 font-mono">
                                  Aceptado por {comment.aiSuggestion.acceptedBy} · {comment.aiSuggestion.acceptedAt}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{comment.aiSuggestion.summary}</p>
                          </div>
                        </div>

                        <MiniDiff diff={comment.aiSuggestion.diff} />

                        {/* Attribution */}
                        <div className="flex items-center gap-1.5 mt-2.5 text-[10px] text-muted-foreground font-mono">
                          <Users className="h-3 w-3" />
                          Contribución de {comment.author} · Analizado por IA
                        </div>

                        {comment.aiSuggestion.status === "pending" && (
                          <div className="flex gap-2 mt-3">
                            <Button size="sm" variant="outline" onClick={() => handleAcceptSuggestion(comment.id)} className="text-xs h-7 text-green-700 border-green-300 hover:bg-green-50 cursor-pointer">
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Aceptar PR
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleRejectSuggestion(comment.id)} className="text-xs h-7 text-red-700 border-red-300 hover:bg-red-50 cursor-pointer">
                              <XCircle className="h-3 w-3 mr-1" /> Rechazar
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {/* Comment input */}
                <div className="pt-4 border-t">
                  <div className="flex items-start gap-2 mb-2 text-xs text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                    <span>Si tu comentario sugiere un cambio, la IA generará automáticamente una propuesta de modificación (PR) para el autor.</span>
                  </div>
                  <textarea
                    placeholder="Añade tu perspectiva al debate... Si sugieres un cambio al texto, la IA lo detectará."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full p-3 bg-white dark:bg-background border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                    rows={3}
                  />
                  <div className="flex items-center justify-between mt-2">
                    {analyzingComment && (
                      <div className="flex items-center gap-1.5 text-xs text-primary">
                        <Loader2 className="h-3 w-3 animate-spin" /> IA analizando comentario...
                      </div>
                    )}
                    <div className="ml-auto">
                      <Button size="sm" onClick={handlePostComment} disabled={submittingComment || !newComment.trim()} className="cursor-pointer">
                        {submittingComment ? "Publicando..." : "Publicar comentario"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ─── RIGHT COLUMN: Meta information ─── */}
          <div className="space-y-4">

            {/* Quality Score */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <QualityRing score={meta.qualityScore} />
                  <div>
                    <p className="font-heading font-semibold text-sm">Puntuación de calidad</p>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                      {meta.qualityScore >= 70 ? "Alta calidad legislativa" : meta.qualityScore >= 40 ? "Calidad moderada" : "Necesita mejoras"}
                    </p>
                  </div>
                </div>
                {/* Compatibility bar */}
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground mb-1">
                    <span>Compatibilidad constitucional</span>
                    <span>{Math.round(meta.constitutionalCompatibility * 100)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-all ${
                        meta.constitutionalCompatibility >= 0.7 ? "bg-green-500" :
                        meta.constitutionalCompatibility >= 0.4 ? "bg-amber-500" : "bg-red-500"
                      }`}
                      style={{ width: `${meta.constitutionalCompatibility * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Etiquetas */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" /> Etiquetas
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {meta.labels.map((label) => (
                    <Badge key={label} variant="outline" className="text-xs">{label}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Objectives */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5" /> Objetivos
                </h3>
                <ul className="space-y-2">
                  {meta.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <ChevronRight className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground leading-relaxed">{obj}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Roadmap */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" /> Hoja de ruta
                </h3>
                <div className="space-y-3">
                  {meta.roadmap.map((phase, i) => (
                    <div key={i} className="relative pl-6 pb-3 border-l-2 border-border last:border-transparent last:pb-0">
                      <div className="absolute left-[-5px] top-1 w-2 h-2 rounded-full bg-primary" />
                      <p className="text-xs font-semibold">{phase.phase}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{phase.description}</p>
                      <Badge variant="outline" className="text-[10px] mt-1 font-mono">{phase.timeline}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* KPIs */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <BarChart3 className="h-3.5 w-3.5" /> Métricas de seguimiento
                </h3>
                <div className="space-y-2.5">
                  {meta.kpis.map((kpi, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground text-xs">{kpi.metric}</span>
                      <div className="flex items-center gap-2">
                        {kpi.current && (
                          <span className="text-[10px] font-mono text-muted-foreground">{kpi.current}</span>
                        )}
                        {kpi.current && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                        <Badge variant="outline" className="text-[10px] font-mono font-semibold">{kpi.target}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Legal Modifications */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Scale className="h-3.5 w-3.5" /> Modificaciones legales
                </h3>
                <div className="space-y-2.5">
                  {meta.legalModifications.map((mod, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-muted/30 border border-border/50">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={`text-[10px] py-0 ${
                          mod.action === "añadir" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                          mod.action === "derogar" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" :
                          "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                        }`}>
                          {mod.action === "añadir" && <Plus className="h-3 w-3 mr-0.5" />}
                          {mod.action === "derogar" && <Minus className="h-3 w-3 mr-0.5" />}
                          {mod.action === "modificar" && <GitBranch className="h-3 w-3 mr-0.5" />}
                          {mod.action}
                        </Badge>
                        <span className="text-[10px] font-mono text-muted-foreground">{mod.article}</span>
                      </div>
                      <p className="text-xs font-medium">{mod.law}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{mod.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Legal Conflicts */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" /> Conflictos legales
                </h3>
                <div className="space-y-2.5">
                  {meta.legalConflicts.map((conflict, i) => (
                    <div key={i} className="p-2.5 rounded-lg border border-border/50 bg-muted/20">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className={`text-[10px] py-0 ${
                          conflict.severity === "alta" ? "border-red-300 text-red-600" :
                          conflict.severity === "media" ? "border-amber-300 text-amber-600" :
                          "border-gray-300 text-gray-600"
                        }`}>
                          {conflict.severity}
                        </Badge>
                        <span className="text-[10px] font-mono text-muted-foreground">{conflict.article}</span>
                      </div>
                      <p className="text-xs font-medium">{conflict.law}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{conflict.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Similar Proposals */}
            {meta.similarProposals.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5" /> Propuestas similares
                  </h3>
                  <div className="space-y-2">
                    {meta.similarProposals.map((sp) => (
                      <Link key={sp.id} href={`/proposal/${sp.id}`} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                        <span className="text-xs font-medium truncate mr-2">{sp.title}</span>
                        <Badge variant="outline" className="text-[10px] font-mono shrink-0">{sp.similarity}%</Badge>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Estimated Impact */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" /> Impacto estimado
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{meta.estimatedImpact}</p>
              </CardContent>
            </Card>

            {/* Support Groups */}
            {meta.supportGroups.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" /> Grupos de apoyo
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {meta.supportGroups.map((g) => (
                      <Badge key={g} variant="secondary" className="text-xs">{g}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Contributors / Attribution */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <GitBranch className="h-3.5 w-3.5" /> Historial de contribuciones
                </h3>
                <div className="space-y-2">
                  {meta.contributors.map((c, i) => (
                    <div key={i} className="flex items-center gap-2.5">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-[10px] bg-primary/10 text-primary">{c.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{c.name}</p>
                        <p className="text-[10px] text-muted-foreground">{c.date}</p>
                      </div>
                      <Badge variant="outline" className={`text-[10px] py-0 ${
                        c.type === "autor" ? "border-primary/30 text-primary" :
                        c.type === "enmienda" ? "border-green-300 text-green-600" :
                        "border-gray-300 text-gray-500"
                      }`}>
                        {c.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
