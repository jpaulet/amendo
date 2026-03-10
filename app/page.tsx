"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { ProposalCard } from "@/components/proposal-card"
import { HeroProposalModal } from "@/components/hero-proposal-modal"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuthGate } from "@/components/auth-gate"
import { useApp } from "@/components/app-provider"
import {
  Shield, Sparkles, Users, Globe, Vote,
  FileText, MessageCircle, ArrowRight, CheckCircle2,
  Heart, Eye, ChevronRight, Loader2, Scale, Terminal,
  BookOpen, Landmark, PenLine, Zap, TrendingUp, Image,
} from "lucide-react"
import { categories } from "@/lib/categories"
import { useI18n } from "@/lib/i18n/provider"
import { useAdmin } from "@/components/admin-provider"

const trendingProposals = [
  {
    id: "1",
    title: "Enmienda de Renta Básica Universal",
    description: "Establecer un derecho constitucional a la renta básica para todos los ciudadanos, garantizando seguridad económica y dignidad.",
    category: "Política Económica",
    upvotes: 1247, downvotes: 89, author: "Sarah Chen",
    createdAt: "2026-02-15", status: "trending", views: 12847, comments: 156,
    trending: true, viral: false, timeLeft: "23 días restantes",
  },
  {
    id: "2",
    title: "Ley de Protección de Privacidad Digital",
    description: "Reforzar las protecciones constitucionales de la privacidad digital y los derechos de datos en la era de la IA y la vigilancia.",
    category: "Derechos Digitales",
    upvotes: 892, downvotes: 34, author: "Alex Rodriguez",
    createdAt: "2026-02-14", status: "trending", views: 8934, comments: 89,
    trending: true, viral: true, timeLeft: "24 días restantes",
  },
  {
    id: "3",
    title: "Mandato Constitucional de Acción Climática",
    description: "Exigir acción gubernamental contra el cambio climático como deber constitucional, con objetivos exigibles.",
    category: "Medio Ambiente",
    upvotes: 756, downvotes: 123, author: "Dr. Emily Watson",
    createdAt: "2026-02-13", status: "trending", views: 6789, comments: 67,
    trending: false, viral: false, timeLeft: "25 días restantes",
  },
]

const recentProposals = [
  {
    id: "4",
    title: "Enmienda de la Sanidad como Derecho Humano",
    description: "Establecer el acceso universal a la sanidad como derecho constitucional fundamental para todos los ciudadanos.",
    category: "Sanidad",
    upvotes: 423, downvotes: 67, author: "Dr. Maria Santos",
    createdAt: "2026-03-06", status: "active", views: 3456, comments: 34, timeLeft: "29 días restantes",
  },
  {
    id: "5",
    title: "Ley de Igualdad en la Financiación Educativa",
    description: "Garantizar una financiación equitativa para todos los colegios públicos independientemente de los ingresos fiscales locales.",
    category: "Educación",
    upvotes: 234, downvotes: 23, author: "Sindicato de Profesores",
    createdAt: "2026-03-07", status: "active", views: 2134, comments: 19, timeLeft: "29 días restantes",
  },
]

const stats = [
  { label: "Ciudadanos", value: "47.892", icon: Users },
  { label: "Propuestas", value: "1.247", icon: FileText },
  { label: "Votos emitidos", value: "234.567", icon: Vote },
  { label: "CC.AA.", value: "17", icon: Globe },
]

const exampleIdeas = [
  "Los juicios tardan demasiado.",
  "El alquiler es inaccesible en mi ciudad.",
  "Los colegios públicos necesitan más financiación.",
  "No puedo ver a un médico sin esperar meses.",
  "Venden mis datos sin mi consentimiento.",
  "La política climática es solo palabras y ninguna acción.",
]

// Simple scroll reveal hook
function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) el.classList.add("revealed") },
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return ref
}

function RevealSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useReveal()
  return <div ref={ref} className={`reveal-on-scroll ${className}`}>{children}</div>
}

export default function HomePage() {
  const { t } = useI18n()
  const [heroInput, setHeroInput] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [showProposalModal, setShowProposalModal] = useState(false)
  const [modalIdea, setModalIdea] = useState("")
  const { requireAuth, AuthDialog } = useAuthGate()
  const { jurisdiction } = useApp()
  const { isPopulated } = useAdmin()

  const displayTrending = isPopulated ? trendingProposals : []
  const displayRecent = isPopulated ? recentProposals : []
  const displayStats = isPopulated
    ? stats
    : stats.map((s) => ({ ...s, value: s.label === "CC.AA." ? "17" : "0" }))

  const handleHeroGenerate = async () => {
    if (!heroInput.trim()) return
    if (!requireAuth("proposal")) return
    setIsGenerating(true)
    setModalIdea(heroInput)
    setTimeout(() => {
      setIsGenerating(false)
      setShowProposalModal(true)
    }, 400)
  }

  const handleExampleClick = (example: string) => {
    setHeroInput(example)
    document.getElementById("hero-input")?.focus()
  }

  return (
    <div className="min-h-screen">
      <AuthDialog />
      <HeroProposalModal
        idea={modalIdea}
        open={showProposalModal}
        onClose={() => { setShowProposalModal(false); setHeroInput("") }}
      />

      {/* ==================== HERO ==================== */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-dot-pattern opacity-40" />
        <div className="hero-orb w-[800px] h-[800px] bg-foreground/8 top-[-20%] left-[-15%]" />
        <div className="hero-orb w-[500px] h-[500px] bg-foreground/5 bottom-[-15%] right-[-10%]" />

        <div className="container mx-auto px-4 relative z-10 py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left — Text + Input */}
            <div className="max-w-xl">
              <div className="animate-fade-in-up" style={{ animationDelay: "0.05s" }}>
                <div className="inline-flex items-center gap-2 mb-8 px-3 py-1.5 rounded-full border border-border bg-card/80 text-xs font-mono text-muted-foreground tracking-wider uppercase">
                  <Terminal className="h-3 w-3" />
                  <span>GitHub para las Leyes. Wikipedia para la Democracia.</span>
                </div>
              </div>

              <h1 className="display-heading mb-6 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
                ¿Qué debería
                <br />
                <span className="text-primary">cambiar?</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
                Cuéntanos qué te frustra. La IA te ayudará a convertirlo en una propuesta real.
                La comunidad debate, vota y juntos damos forma a las normas que nos gobiernan.
              </p>

              {/* AI Input */}
              <div className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
                <div className="border border-border rounded-xl bg-card shadow-sm overflow-hidden">
                  <textarea
                    id="hero-input"
                    placeholder='¿Qué te frustra? Ej: "Los juicios tardan demasiado" o "El alquiler es inaccesible"'
                    value={heroInput}
                    onChange={(e) => setHeroInput(e.target.value.slice(0, 500))}
                    className="w-full min-h-[100px] p-5 bg-transparent text-base resize-none focus:outline-none placeholder:text-muted-foreground/40"
                    disabled={isGenerating}
                  />
                  <div className="flex items-center justify-between px-5 py-3 border-t border-border bg-muted/20">
                    <span className="text-[11px] font-mono text-muted-foreground">{heroInput.length}/500</span>
                    <Button
                      onClick={handleHeroGenerate}
                      disabled={!heroInput.trim() || isGenerating}
                      className="cursor-pointer"
                    >
                      {isGenerating ? (
                        <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Procesando...</>
                      ) : (
                        <><Sparkles className="h-4 w-4 mr-2" /> Generar propuesta</>
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Example ideas */}
              <div className="mt-5 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
                <p className="text-[10px] font-mono text-muted-foreground mb-2.5 uppercase tracking-widest">Prueba un ejemplo</p>
                <div className="flex flex-wrap gap-2">
                  {exampleIdeas.map((idea) => (
                    <button
                      key={idea}
                      onClick={() => handleExampleClick(idea)}
                      className="text-xs px-3 py-1.5 rounded-full border border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-all cursor-pointer"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Hero illustration placeholder */}
            <div className="hidden lg:block animate-fade-in-up" style={{ animationDelay: "0.35s" }}>
              <div className="illustration-placeholder illustration-placeholder-square">
                <div className="illustration-label">
                  <Image className="h-8 w-8 mx-auto mb-3 opacity-30" />
                  <p>Ilustración hero</p>
                  <p className="text-[9px] mt-1 opacity-60">Ciudadanos colaborando en la gobernanza</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* ==================== STATS BAR ==================== */}
      <section className="py-16 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {displayStats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="stat-number">{stat.value}</div>
                <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== NARRATIVE 1 — The Problem (text left, illustration right) ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
              <div className="max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">El Problema</p>
                <h2 className="display-heading mb-6">
                  Las leyes moldean cada aspecto de nuestras vidas.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  Sin embargo, los ciudadanos casi no tienen voz al escribirlas. La democracia actual es un evento periódico — un voto cada pocos años por representantes que operan con casi total autonomía.
                </p>
                <p className="text-base text-muted-foreground leading-relaxed mb-8">
                  La brecha entre la frustración ciudadana y la acción legislativa es enorme. La mayoría lo siente. Pocos tienen las herramientas para hacer algo al respecto.
                </p>
                <Link href="/manifesto">
                  <Button variant="outline" size="lg" className="cursor-pointer">
                    Leer el manifiesto <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
              <div className="illustration-placeholder">
                <div className="illustration-label">
                  <Image className="h-8 w-8 mx-auto mb-3 opacity-30" />
                  <p>Ilustración: La desconexión</p>
                  <p className="text-[9px] mt-1 opacity-60">Ciudadanos separados del proceso legislativo</p>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ==================== NARRATIVE 2 — The Solution (illustration left, text right) ==================== */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
              <div className="order-2 lg:order-1 illustration-placeholder">
                <div className="illustration-label">
                  <Image className="h-8 w-8 mx-auto mb-3 opacity-30" />
                  <p>Ilustración: El proceso</p>
                  <p className="text-[9px] mt-1 opacity-60">Señal → Idea → Propuesta → Ley transformación</p>
                </div>
              </div>
              <div className="order-1 lg:order-2 max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">La Solución</p>
                <h2 className="display-heading mb-6">
                  De la frustración
                  <br />
                  <span className="text-primary">a la legislación.</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  Democracy Project transforma las frustraciones ciudadanas en legislación accionable a través de la inteligencia colectiva. La IA traduce, la comunidad debate, todos votan por igual.
                </p>

                <div className="space-y-4">
                  {[
                    { num: "50+", label: "Señal → Idea", desc: "La IA estructura tu frustración en un planteamiento del problema" },
                    { num: "500+", label: "Idea → Propuesta", desc: "Paquete legislativo completo de 9 secciones con presupuesto y KPIs" },
                    { num: "5.000+", label: "Propuesta → Ley", desc: "Texto legal formal, revisado por expertos, votación estacional" },
                  ].map((step) => (
                    <div key={step.label} className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-foreground flex items-center justify-center flex-shrink-0">
                        <span className="font-mono text-xs font-bold text-background">{step.num}</span>
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-sm">{step.label}</h3>
                        <p className="text-sm text-muted-foreground">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ==================== HOW IT WORKS — 4 Feature Cards with visuals ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Proceso</p>
              <h2 className="display-heading mb-6">
                De señal a ley
                <br />
                en cuatro pasos.
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                No necesitas experiencia legal. Escribe con tus propias palabras y la comunidad se encarga del resto.
              </p>
            </div>
          </RevealSection>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {[
              { step: "01", title: "Señal", desc: "Comparte lo que te frustra en palabras simples — 280 caracteres, sin jerga legal. Cuando 50 ciudadanos la apoyan, la IA la estructura en una Idea.", icon: PenLine, img: "Ciudadanos compartiendo frustraciones" },
              { step: "02", title: "Proponer", desc: "La IA genera un paquete legislativo completo de 9 secciones: cambios legales, presupuesto, KPIs. La comunidad debate y refina.", icon: Sparkles, img: "La IA estructurando políticas" },
              { step: "03", title: "Votar", desc: "Cada ciudadano vota por igual, de forma anónima y verificable. Una persona = un voto. Siempre.", icon: Vote, img: "Votación anónima verificada" },
              { step: "04", title: "Incorporar", desc: "Las propuestas aprobadas se convierten en enmiendas a la WikiConstitución. Versionadas, auditables, permanentes.", icon: CheckCircle2, img: "Constitución viva evolucionando" },
            ].map((item) => (
              <RevealSection key={item.step}>
                <div className="feature-card-visual h-full">
                  <div className="card-image">
                    <div className="illustration-label">
                      <Image className="h-6 w-6 mx-auto mb-2 opacity-30" />
                      <p>{item.img}</p>
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
                        <span className="font-mono text-[10px] font-bold text-background">{item.step}</span>
                      </div>
                      <h3 className="font-heading font-bold text-lg">{item.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FULL-WIDTH ILLUSTRATION BAND ==================== */}
      <div className="illustration-band section-soft">
        <div className="illustration-placeholder max-w-5xl mx-4" style={{ aspectRatio: "21/9" }}>
          <div className="illustration-label">
            <Image className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p>Ilustración a ancho completo: El ecosistema de Democracy Project</p>
            <p className="text-[9px] mt-1 opacity-60">Vista general de la plataforma: señales, propuestas, votación y constitución</p>
          </div>
        </div>
      </div>

      {/* ==================== LIVING FEED — Signals ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="grid lg:grid-cols-2 gap-16 items-start max-w-6xl mx-auto">
              <div className="max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">En directo</p>
                <h2 className="display-heading mb-6">
                  Qué dicen
                  <br />
                  los ciudadanos.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  Frustraciones reales de personas reales. Cada señal es la semilla de una ley potencial. Apoya las que te importan.
                </p>

                <div className="illustration-placeholder illustration-placeholder-wide">
                  <div className="illustration-label">
                    <Image className="h-6 w-6 mx-auto mb-2 opacity-30" />
                    <p>Ilustración: Feed de señales</p>
                    <p className="text-[9px] mt-1 opacity-60">Visualización de actividad comunitaria</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {(isPopulated ? [
                  { text: "Los juicios tardan demasiado. Justicia retrasada es justicia negada.", supports: 127, category: "Justicia", status: "signal" },
                  { text: "El alquiler es inaccesible en mi ciudad. Necesitamos control de alquileres.", supports: 89, category: "Política Económica", status: "idea" },
                  { text: "Venden mis datos sin mi consentimiento.", supports: 341, category: "Derechos Digitales", status: "proposal" },
                  { text: "Los colegios públicos necesitan más financiación. Los profesores merecen un salario justo.", supports: 203, category: "Educación", status: "idea" },
                  { text: "La política climática es solo palabras y ninguna acción.", supports: 156, category: "Medio Ambiente", status: "idea" },
                  { text: "Los políticos no deberían servir más de dos mandatos.", supports: 412, category: "Gobernanza", status: "proposal" },
                ] : []).map((signal, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:border-foreground/20 transition-colors">
                    <div className="flex flex-col items-center gap-0.5 min-w-[44px]">
                      <button className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                        <ChevronRight className="h-4 w-4 rotate-[-90deg]" />
                      </button>
                      <span className="font-mono text-sm font-bold">{signal.supports}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-relaxed">{signal.text}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-[10px] font-mono">{signal.category}</Badge>
                        <Badge variant={signal.status === "proposal" ? "default" : "secondary"} className="text-[10px] font-mono capitalize">
                          {signal.status === "signal" ? "Señal" : signal.status === "idea" ? "Idea · 50+" : "Propuesta · 500+"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
                {!isPopulated && (
                  <div className="text-center py-16 border border-dashed border-border rounded-xl">
                    <PenLine className="h-8 w-8 icon-mono mx-auto mb-3" />
                    <h3 className="font-heading font-semibold mb-1">No hay señales todavía</h3>
                    <p className="text-sm text-muted-foreground mb-4">Sé el primero en compartir qué te frustra.</p>
                    <Button
                      className="cursor-pointer"
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: "smooth" })
                        setTimeout(() => document.getElementById("hero-input")?.focus(), 500)
                      }}
                    >
                      <PenLine className="h-4 w-4 mr-2" /> Comparte una señal
                    </Button>
                  </div>
                )}
                {isPopulated && (
                  <div className="text-center mt-4">
                    <Link href="/proposals">
                      <Button variant="outline" className="cursor-pointer">
                        Ver todas las señales <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ==================== VALUES — Three pillars with illustrations ==================== */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Principios</p>
              <h2 className="display-heading mb-6">
                Construido sobre confianza,
                <br />
                no promesas.
              </h2>
            </div>
          </RevealSection>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: Scale,
                title: "Voz colectiva",
                desc: "Cada propuesta es moldeada por la comunidad. Las mejores ideas ascienden por mérito, no por dinero o contactos.",
                img: "Colaboración comunitaria",
              },
              {
                icon: Shield,
                title: "Igualdad por diseño",
                desc: "Una persona, un voto. Siempre. Sin excepciones. Tu voz tiene el mismo peso que la de todos los demás.",
                img: "Igualdad en acción",
              },
              {
                icon: Eye,
                title: "Nada oculto",
                desc: "Cada voto, cada proceso, cada decisión es transparente y verificable. La confianza está integrada en el sistema.",
                img: "Transparencia total",
              },
            ].map((item) => (
              <RevealSection key={item.title}>
                <div className="feature-card-visual h-full">
                  <div className="card-image">
                    <div className="illustration-label">
                      <Image className="h-6 w-6 mx-auto mb-2 opacity-30" />
                      <p>{item.img}</p>
                    </div>
                  </div>
                  <div className="card-body">
                    <item.icon className="h-5 w-5 icon-mono mb-3" />
                    <h3 className="font-heading font-bold text-lg mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== SHOWCASE — Trending Proposals ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="flex items-end justify-between mb-12 max-w-5xl mx-auto">
              <div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-2">Propuestas activas</p>
                <h2 className="font-heading text-3xl md:text-4xl font-bold">Qué proponen los ciudadanos</h2>
              </div>
              <Link href="/proposals" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                Ver todas <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealSection>

          {displayTrending.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
              {displayTrending.map((proposal) => (
                <RevealSection key={proposal.id}>
                  <ProposalCard proposal={proposal} />
                </RevealSection>
              ))}
            </div>
          ) : (
            <RevealSection>
              <div className="text-center py-20 border border-dashed border-border rounded-2xl max-w-5xl mx-auto">
                <FileText className="h-10 w-10 icon-mono mx-auto mb-4" />
                <h3 className="font-heading text-xl font-semibold mb-2">Aún no hay propuestas</h3>
                <p className="text-sm text-muted-foreground mb-6">Sé el primero en proponer un cambio legislativo.</p>
                <Button
                  className="cursor-pointer"
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: "smooth" })
                    setTimeout(() => document.getElementById("hero-input")?.focus(), 500)
                  }}
                >
                  <Sparkles className="h-4 w-4 mr-2" /> Crear la primera propuesta
                </Button>
              </div>
            </RevealSection>
          )}
        </div>
      </section>

      {/* ==================== Categories — Visual grid ==================== */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-14 max-w-2xl mx-auto">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Temas</p>
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Explorar por categoría</h2>
              <p className="text-lg text-muted-foreground">
                De la sanidad a los derechos digitales — encuentra los temas que te importan.
              </p>
            </div>
          </RevealSection>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 max-w-5xl mx-auto">
            {categories.map((cat) => (
              <Link key={cat.id} href={`/category/${cat.id}`}>
                <div className="feature-card-visual group cursor-pointer h-full">
                  <div className="card-image !aspect-square flex items-center justify-center">
                    <span className="text-4xl grayscale group-hover:grayscale-0 transition-all duration-300">{cat.emoji}</span>
                  </div>
                  <div className="p-4 text-center">
                    <h3 className="font-heading font-semibold text-sm mb-0.5 group-hover:text-foreground transition-colors">{cat.name}</h3>
                    <p className="text-[10px] text-muted-foreground font-mono">{cat.proposals} propuestas</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CTA PAIR — With illustration ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              <Card className="border hover:border-foreground/20 transition-all group overflow-hidden rounded-2xl">
                <div className="aspect-[16/10] bg-muted flex items-center justify-center">
                  <div className="illustration-label">
                    <Image className="h-6 w-6 mx-auto mb-2 opacity-30" />
                    <p>Crear una propuesta</p>
                  </div>
                </div>
                <CardContent className="p-8">
                  <Sparkles className="h-6 w-6 icon-mono mb-4 group-hover:text-foreground transition-colors" />
                  <h3 className="font-heading font-bold text-xl mb-2">Crear una propuesta</h3>
                  <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                    ¿Algo te frustra? Escríbelo con tus propias palabras y deja que la IA redacte la propuesta legislativa. No necesitas experiencia legal.
                  </p>
                  <Button
                    size="lg"
                    className="cursor-pointer w-full"
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: "smooth" })
                      setTimeout(() => document.getElementById("hero-input")?.focus(), 500)
                    }}
                  >
                    Empezar a escribir <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
              <Card className="border hover:border-foreground/20 transition-all group overflow-hidden rounded-2xl">
                <div className="aspect-[16/10] bg-muted flex items-center justify-center">
                  <div className="illustration-label">
                    <Image className="h-6 w-6 mx-auto mb-2 opacity-30" />
                    <p>Únete al movimiento</p>
                  </div>
                </div>
                <CardContent className="p-8">
                  <Users className="h-6 w-6 icon-mono mb-4 group-hover:text-foreground transition-colors" />
                  <h3 className="font-heading font-bold text-xl mb-2">Únete al movimiento</h3>
                  <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                    Forma parte de una comunidad creciente de ciudadanos que construyen la democracia juntos. Tu voz importa.
                  </p>
                  <Link href="/sign-up">
                    <Button variant="outline" size="lg" className="cursor-pointer w-full">
                      Participar <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ==================== TERMINAL SECTION — The Manifesto ==================== */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
              <div className="max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">La Visión</p>
                <h2 className="display-heading mb-6">
                  Legislación de
                  <br />
                  código abierto.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  Cada gran proyecto de código abierto empezó como un proyecto pequeño e impracticable de un puñado de personas comprometidas. Linux, Wikipedia, GitHub — triunfaron porque tenían razón sobre un cambio fundamental en la colaboración.
                </p>
                <p className="text-base text-muted-foreground leading-relaxed mb-8">
                  Democracy Project apuesta a que ese mismo cambio está ocurriendo ahora en la gobernanza.
                </p>
                <Link href="/manifesto">
                  <Button variant="outline" size="lg" className="cursor-pointer">
                    Leer el manifiesto completo <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>

              <div className="terminal-card">
                <div className="terminal-header">
                  <div className="terminal-dot" style={{ background: "#ff5f57" }} />
                  <div className="terminal-dot" style={{ background: "#febc2e" }} />
                  <div className="terminal-dot" style={{ background: "#28c840" }} />
                  <span className="text-[10px] font-mono text-white/30 ml-2">democracy-project — manifiesto</span>
                </div>
                <div className="terminal-body">
                  <p className="comment"># democracy-project v1.0</p>
                  <p className="comment"># GitHub para las Leyes. Wikipedia para la Democracia.</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">describe</span> --vision</p>
                  <p className="highlight">&gt; La ley debería evolucionar como el software de código abierto —</p>
                  <p className="highlight">&gt; transparente, colaborativo, versionado, auditable,</p>
                  <p className="highlight">&gt; impulsado por la comunidad.</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">cat</span> --pipeline</p>
                  <p>&gt; Señal (50+) → Idea (500+) → Propuesta (5000+) → Ley</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">list</span> --principles</p>
                  <p>&gt; 1. Una persona = un voto. No negociable.</p>
                  <p>&gt; 2. La IA elimina la barrera de la jerga legal.</p>
                  <p>&gt; 3. Cada proceso es transparente y verificable.</p>
                  <p>&gt; 4. Decimos &apos;Ciudadano&apos; — nunca &apos;Usuario&apos;.</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">join</span> --movement<span className="animate-terminal-blink">_</span></p>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ==================== FINAL CTA ==================== */}
      <section className="py-32 md:py-40 relative overflow-hidden">
        <div className="absolute inset-0 bg-foreground" />
        <div className="absolute inset-0 bg-dot-pattern opacity-10" />

        <div className="container mx-auto px-4 text-center relative z-10">
          <RevealSection>
            <Landmark className="h-10 w-10 text-background/20 mx-auto mb-8" />
            <h2 className="display-heading mb-6 text-background">
              La democracia no es
              <br />
              un deporte de espectadores.
            </h2>
            <p className="text-lg mb-10 text-background/50 max-w-xl mx-auto leading-relaxed">
              El mundo necesita ciudadanos que no solo voten, sino que escriban las leyes.
              Empieza hoy. Tu frustración podría convertirse en texto constitucional.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="secondary"
                className="cursor-pointer font-semibold text-base px-8 py-6"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: "smooth" })
                  setTimeout(() => document.getElementById("hero-input")?.focus(), 500)
                }}
              >
                <PenLine className="h-5 w-5 mr-2" />
                Escribe tu señal
              </Button>
              <Link href="/about">
                <Button size="lg" variant="outline" className="cursor-pointer font-semibold border-background/20 text-background hover:bg-background/10 bg-transparent text-base px-8 py-6">
                  Saber más <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-xs font-mono text-background/30 uppercase tracking-wider">
              {["Open Source", "1 Persona = 1 Voto", "Totalmente Transparente", "100% Gratuito", "AGPL-3.0"].map((text) => (
                <span key={text} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3" />
                  {text}
                </span>
              ))}
            </div>
          </RevealSection>
        </div>
      </section>
    </div>
  )
}
