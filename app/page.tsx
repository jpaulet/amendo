"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { ProposalCard } from "@/components/proposal-card"
import { HeroProposalModal } from "@/components/hero-proposal-modal"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuthGate } from "@/components/auth-gate"
import {
  Shield, Sparkles, Users, Globe, Vote,
  FileText, ArrowRight, CheckCircle2, Eye, ChevronRight,
  Loader2, Landmark, PenLine, GitCommit, History, Code2, Github,
} from "lucide-react"
import { categories } from "@/lib/categories"
import { useAdmin } from "@/components/admin-provider"
import {
  CardIllustration,
  HeroCollaboration,
  ProcessPipeline,
  SignalFeed,
} from "@/components/illustrations"
import { QualityMeter, useProposalQuality } from "@/components/quality-meter"

const trendingProposals = [
  {
    id: "1",
    title: "Enmienda de Renta Básica Universal",
    description: "Establecer un derecho constitucional a la renta básica para todos los ciudadanos, garantizando seguridad económica y dignidad.",
    category: "Política Económica",
    upvotes: 1247, downvotes: 89, authorName: "Laura García",
    createdAt: "2026-01-15", status: "approved", stage: "aprobada" as const, views: 12847, comments: 156,
    trending: true, viral: false, qualityScore: 92,
  },
  {
    id: "2",
    title: "Ley de Protección de Privacidad Digital",
    description: "Reforzar las protecciones constitucionales de la privacidad digital y los derechos de datos en la era de la IA y la vigilancia.",
    category: "Derechos Digitales",
    upvotes: 892, downvotes: 34, authorName: "Alejandro Rodríguez",
    createdAt: "2026-01-14", status: "active", stage: "propuesta" as const, views: 8934, comments: 89,
    trending: true, viral: true, qualityScore: 83,
  },
  {
    id: "3",
    title: "Mandato Constitucional de Acción Climática",
    description: "Exigir acción gubernamental contra el cambio climático como deber constitucional, con objetivos exigibles.",
    category: "Medio Ambiente",
    upvotes: 756, downvotes: 123, authorName: "Dra. Elena Martínez",
    createdAt: "2026-02-13", status: "active", stage: "borrador" as const, views: 6789, comments: 67,
    trending: false, viral: false, qualityScore: 71,
  },
]


// Demo figures — shown only in populated demo mode and always labelled as such,
// so they are never read as real platform metrics.
const stats = [
  { label: "Participantes", value: "47.892", icon: Users },
  { label: "Propuestas", value: "1.247", icon: FileText },
  { label: "Votos", value: "234.567", icon: Vote },
  { label: "Temas", value: String(categories.length), icon: Globe },
]

// Chips show a neutral label; clicking fills a structured draft. The drafts
// describe what the author proposes — no statistics presented as fact — and
// are written to clear the hero quality gate (QUALITY_THRESHOLD).
const exampleIdeas = [
  {
    label: "Reducir los tiempos de los juicios civiles",
    text: "Problema: los juicios civiles son demasiado lentos y muchas personas esperan años a una sentencia. Propuesta: establecer por ley plazos procesales máximos y aumentar el número de jueces. Beneficia a familias, trabajadores y autónomos que dependen de la justicia.",
  },
  {
    label: "Mejorar el acceso a la vivienda",
    text: "Problema: la vivienda es inaccesible para muchos jóvenes e inquilinos en las ciudades. Propuesta: aumentar la oferta de vivienda pública protegida y regular su acceso por nivel de ingresos. Beneficia a jóvenes y familias con salarios bajos.",
  },
  {
    label: "Financiación mínima para escuelas rurales",
    text: "Problema: la falta de financiación hace cerrar colegios públicos en zonas rurales. Propuesta: garantizar por ley un presupuesto mínimo por alumno, independientemente del municipio. Beneficia a estudiantes y familias de pueblos pequeños.",
  },
  {
    label: "Menos espera para ver a un especialista",
    text: "Problema: la espera para ver a un especialista en la sanidad pública es excesiva. Propuesta: establecer un plazo máximo legal de atención y ampliar las plazas de médicos especialistas. Beneficia a pacientes y familias de toda la comunidad.",
  },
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
  const [heroInput, setHeroInput] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [showProposalModal, setShowProposalModal] = useState(false)
  const [modalIdea, setModalIdea] = useState("")
  const { requireAuth, AuthDialog } = useAuthGate()
  const { isPopulated } = useAdmin()
  const quality = useProposalQuality(heroInput)

  const displayTrending = isPopulated ? trendingProposals : []

  const handleHeroGenerate = async () => {
    if (!heroInput.trim()) return
    if (!quality.passed) return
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

  const focusHeroInput = () => {
    document.getElementById("propose")?.scrollIntoView({ behavior: "smooth", block: "center" })
    setTimeout(() => document.getElementById("hero-input")?.focus(), 500)
  }

  return (
    <div className="min-h-screen">
      <AuthDialog />
      <HeroProposalModal
        idea={modalIdea}
        open={showProposalModal}
        onClose={() => { setShowProposalModal(false); setHeroInput("") }}
      />

      {/* ==================== HERO — what you can do here ==================== */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-dot-pattern opacity-40" />
        <div className="hero-orb w-[800px] h-[800px] bg-foreground/8 top-[-20%] left-[-15%]" />
        <div className="hero-orb w-[500px] h-[500px] bg-foreground/5 bottom-[-15%] right-[-10%]" />

        <div className="container mx-auto px-4 relative z-10 py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left — Text + Input */}
            <div className="max-w-xl">
              <h1 className="display-heading !text-[clamp(1.75rem,2.6vw,2.25rem)] mb-6 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
                GitHub para las leyes.
                <br />
                <span className="text-primary">Wikipedia para la democracia.</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
                Una plataforma abierta para <strong className="text-foreground font-semibold">proponer, debatir y votar</strong> cambios
                en las normas que nos afectan.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-12 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
                <Button size="lg" className="cursor-pointer" onClick={focusHeroInput}>
                  <PenLine className="h-4 w-4 mr-2" /> Proponer una idea
                </Button>
                <Link href="/proposals">
                  <Button size="lg" variant="outline" className="cursor-pointer w-full">
                    Explorar propuestas <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>

              {/* AI Input */}
              <div id="propose" className="animate-fade-in-up scroll-mt-24" style={{ animationDelay: "0.25s" }}>
                <h2 className="font-heading text-2xl font-bold mb-1.5">¿Qué debería cambiar?</h2>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  Escribe tu idea y la IA te ayudará a convertirla en una propuesta concreta, clara y debatible.
                </p>
                <div className="border border-border rounded-xl bg-card shadow-sm overflow-hidden">
                  <textarea
                    id="hero-input"
                    aria-label="¿Qué debería cambiar?"
                    placeholder="Describe el problema, qué cambiarías y a quién beneficiaría."
                    value={heroInput}
                    onChange={(e) => setHeroInput(e.target.value.slice(0, 500))}
                    className="w-full min-h-[100px] p-5 bg-transparent text-base resize-none focus:outline-none placeholder:text-muted-foreground/40"
                    disabled={isGenerating}
                  />
                  {/* Quality meter */}
                  {heroInput.trim().length > 0 && (
                    <div className="px-5 py-3 border-t border-border">
                      <QualityMeter text={heroInput} compact />
                    </div>
                  )}
                  <div className="flex items-center justify-between px-5 py-3 border-t border-border bg-muted/20">
                    <span className="text-[11px] font-mono text-muted-foreground">{heroInput.length}/500</span>
                    <Button
                      onClick={handleHeroGenerate}
                      disabled={!heroInput.trim() || isGenerating || !quality.passed}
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
                <p className="text-[10px] font-mono text-muted-foreground mb-2.5 uppercase tracking-widest">O prueba un ejemplo</p>
                <div className="flex flex-wrap gap-2">
                  {exampleIdeas.map((idea) => (
                    <button
                      key={idea.label}
                      onClick={() => handleExampleClick(idea.text)}
                      className="text-xs px-3 py-1.5 rounded-full border border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-all cursor-pointer"
                    >
                      Ejemplo: {idea.label.charAt(0).toLowerCase() + idea.label.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Hero illustration */}
            <div className="hidden lg:block animate-fade-in-up" style={{ animationDelay: "0.35s" }}>
              <HeroCollaboration />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* ==================== HOW IT WORKS — idea → collective decision ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Cómo funciona</p>
              <h2 className="display-heading mb-6">
                De una idea
                <br />
                a una decisión colectiva.
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                No necesitas experiencia legal. Escribe con tus propias palabras; la comunidad aporta el resto.
              </p>
            </div>
          </RevealSection>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {[
              { step: "01", title: "Propón", desc: "Plantea un problema, una mejora o un cambio que te gustaría ver. La IA puede ayudarte a estructurarlo y convertirlo en una propuesta concreta.", img: "Ciudadanos compartiendo frustraciones" },
              { step: "02", title: "Debate", desc: "La comunidad aporta argumentos, información y alternativas. Las propuestas evolucionan a partir de las contribuciones de otras personas.", img: "La IA estructurando políticas" },
              { step: "03", title: "Vota", desc: "Cuando una propuesta está lista, la comunidad puede votar sobre ella mediante un proceso transparente y verificable. Una persona, un voto.", img: "Votación anónima verificada" },
              { step: "04", title: "Consulta", desc: "Todo queda registrado: propuestas, versiones, debate y resultados. La participación no desaparece después de una votación.", img: "Constitución viva evolucionando" },
            ].map((item) => (
              <RevealSection key={item.step}>
                <div className="feature-card-visual h-full">
                  <div className="card-image">
                    <CardIllustration name={item.img} />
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

      {/* ==================== DIFFERENTIATOR — laws with history ==================== */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
              <div className="order-2 lg:order-1">
                <ProcessPipeline />
              </div>
              <div className="order-1 lg:order-2 max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Por qué «GitHub para las leyes»</p>
                <h2 className="display-heading mb-6">
                  Las leyes también
                  <br />
                  <span className="text-primary">pueden tener historial.</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  Propón un cambio. Discútelo. Modifícalo. Vótalo. Y consulta en cualquier momento cómo ha evolucionado, quién lo ha propuesto y por qué.
                </p>

                <div className="space-y-4 mb-8">
                  {[
                    { icon: GitCommit, label: "Versiones", desc: "Cada enmienda queda registrada como un cambio sobre el texto: qué se añade y qué se elimina." },
                    { icon: Users, label: "Autoría y contribuciones", desc: "Se ve quién propone, quién aporta argumentos y cómo mejora la propuesta con cada aportación." },
                    { icon: History, label: "Trazabilidad", desc: "Debate, votación y resultado quedan vinculados a cada versión. Nada se reescribe en silencio." },
                  ].map((item) => (
                    <div key={item.label} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-foreground flex items-center justify-center flex-shrink-0">
                        <item.icon className="h-4 w-4 text-background" />
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-sm">{item.label}</h3>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link href="/constitution">
                  <Button variant="outline" size="lg" className="cursor-pointer">
                    Ver el historial de la Constitución <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ==================== DEMO STATS ==================== */}
      {isPopulated && (
        <section className="py-16 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="stat-number">{stat.value}</div>
                  <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
            <p className="text-center mt-8">
              <Badge variant="outline" className="text-[10px] font-mono uppercase tracking-wider">Datos de demostración</Badge>
            </p>
          </div>
        </section>
      )}

      {/* ==================== LIVING FEED — Signals ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="grid lg:grid-cols-2 gap-16 items-start max-w-6xl mx-auto">
              <div className="max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Señales</p>
                <h2 className="display-heading mb-6">
                  Donde empiezan
                  <br />
                  las propuestas.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  Una señal es una idea en su forma más simple: algo que alguien cambiaría. Con suficientes apoyos, se convierte en una propuesta que la comunidad puede desarrollar.
                </p>

                <SignalFeed />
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
                    <p className="text-sm text-muted-foreground mb-4">Sé el primero en contar qué cambiarías.</p>
                    <Button className="cursor-pointer" onClick={focusHeroInput}>
                      <PenLine className="h-4 w-4 mr-2" /> Proponer una idea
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

      {/* ==================== SHOWCASE — Active proposals ==================== */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="flex items-end justify-between mb-12 max-w-5xl mx-auto">
              <div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-2">Propuestas activas</p>
                <h2 className="font-heading text-3xl md:text-4xl font-bold">En debate ahora</h2>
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
                <p className="text-sm text-muted-foreground mb-6">Sé el primero en proponer un cambio.</p>
                <Button className="cursor-pointer" onClick={focusHeroInput}>
                  <Sparkles className="h-4 w-4 mr-2" /> Crear la primera propuesta
                </Button>
              </div>
            </RevealSection>
          )}
        </div>
      </section>

      {/* ==================== Categories ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-14 max-w-2xl mx-auto">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Temas</p>
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Explora lo que la comunidad está proponiendo</h2>
              <p className="text-lg text-muted-foreground">
                De la sanidad a los derechos digitales: encuentra los temas que te importan.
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

          <div className="text-center mt-10">
            <Link href="/proposals">
              <Button variant="outline" size="lg" className="cursor-pointer">
                Ver todas las propuestas <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== PRINCIPLES — four pillars ==================== */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-16 max-w-4xl mx-auto">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Principios</p>
              <h2 className="display-heading mb-6">
                La democracia también necesita buenas herramientas.
              </h2>
            </div>
          </RevealSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {[
              { icon: Code2, title: "Abierta", desc: "Código abierto y estándares abiertos, para que la tecnología pueda ser auditada y mejorada por la comunidad.", img: "Colaboración abierta" },
              { icon: Eye, title: "Transparente", desc: "Las propuestas y sus versiones pueden consultarse y seguirse a lo largo del tiempo.", img: "Transparencia total" },
              { icon: Users, title: "Participativa", desc: "No solo puedes votar. Puedes proponer, argumentar, mejorar y contribuir.", img: "Crear una propuesta" },
              { icon: Shield, title: "Verificable", desc: "Las votaciones usan tecnología diseñada para ofrecer garantías de seguridad, privacidad e integridad de los resultados.", img: "Una persona un voto" },
            ].map((item) => (
              <RevealSection key={item.title}>
                <div className="feature-card-visual h-full">
                  <div className="card-image">
                    <CardIllustration name={item.img} />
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

      {/* ==================== OPEN INFRASTRUCTURE — how it's built ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
              <div className="max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Infraestructura abierta</p>
                <h2 className="display-heading mb-6">
                  Código abierto
                  <br />
                  <span className="text-primary">para innovar en democracia.</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  Democracy Project combina participación, deliberación y votación en una plataforma de código abierto.
                </p>
                <p className="text-base text-muted-foreground leading-relaxed mb-6">
                  Puedes usarla para experimentar con nuevas formas de participación, adaptar sus procesos a diferentes comunidades y construir sobre la tecnología existente.
                </p>
                <p className="text-[11px] font-mono text-muted-foreground/70 mb-8">AGPL-3.0 · Contenido CC BY 4.0</p>
                <div className="flex flex-wrap gap-3">
                  <a href="https://github.com/democracyproject" target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="cursor-pointer">
                      <Github className="h-4 w-4 mr-2" /> GitHub
                    </Button>
                  </a>
                  <Link href="/how-it-works">
                    <Button variant="outline" className="cursor-pointer">Cómo funciona</Button>
                  </Link>
                  <Link href="/manifesto">
                    <Button variant="outline" className="cursor-pointer">Manifiesto</Button>
                  </Link>
                </div>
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
                  <p className="comment"># GitHub para las leyes. Wikipedia para la democracia.</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">describe</span> --vision</p>
                  <p className="highlight">&gt; Las normas pueden evolucionar como el software abierto —</p>
                  <p className="highlight">&gt; transparentes, colaborativas, versionadas, auditables.</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">cat</span> --flow</p>
                  <p>&gt; Propón → Debate → Vota → Consulta</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">list</span> --principles</p>
                  <p>&gt; 1. Una persona = un voto.</p>
                  <p>&gt; 2. La IA ayuda a redactar; la comunidad decide.</p>
                  <p>&gt; 3. Cada proceso es transparente y verificable.</p>
                  <p>&gt; 4. Cada cambio deja historial.</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">git</span> clone democracy-project<span className="animate-terminal-blink">_</span></p>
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
              ¿Qué cambiarías tú?
            </h2>
            <p className="text-lg mb-10 text-background/50 max-w-xl mx-auto leading-relaxed">
              Propón una idea, aporta argumentos a las de otras personas o vota las que estén listas.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="secondary"
                className="cursor-pointer font-semibold text-base px-8 py-6"
                onClick={focusHeroInput}
              >
                <PenLine className="h-5 w-5 mr-2" />
                Proponer una idea
              </Button>
              <Link href="/proposals">
                <Button size="lg" variant="outline" className="cursor-pointer font-semibold border-background/20 text-background hover:bg-background/10 bg-transparent text-base px-8 py-6">
                  Explorar propuestas <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-xs font-mono text-background/30 uppercase tracking-wider">
              {["Código abierto", "1 persona = 1 voto", "Transparente", "Gratuito", "AGPL-3.0"].map((text) => (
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
