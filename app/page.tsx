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
import { categories, categoryLabel } from "@/lib/categories"
import { useI18n } from "@/lib/i18n/provider"
import { useAdmin } from "@/components/admin-provider"
import { HeroVideo } from "@/components/hero-video"
import { Visual } from "@/components/visual"
import { QualityMeter, useProposalQuality } from "@/components/quality-meter"
import { useLiveProposals } from "@/hooks/use-live-proposals"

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


const trendingProposalsEn = [
  { ...trendingProposals[0], title: "Universal Basic Income Amendment", description: "Establish a constitutional right to a basic income for every citizen, guaranteeing economic security and dignity.", category: "Economic Policy", authorName: "Laura García" },
  { ...trendingProposals[1], title: "Digital Privacy Protection Act", description: "Strengthen constitutional protection of digital privacy and data rights in the age of AI and surveillance.", category: "Digital Rights" },
  { ...trendingProposals[2], title: "Constitutional Mandate for Climate Action", description: "Make government action on climate change a constitutional duty, with enforceable targets.", category: "Environment", authorName: "Dr. Elena Martínez" },
]

// Demo figures — shown only in populated demo mode and always labelled as such,
// so they are never read as real platform metrics.
const stats = [
  { label: "Participantes", labelEn: "Participants", value: "47.892", valueEn: "47,892", icon: Users },
  { label: "Propuestas", labelEn: "Proposals", value: "1.247", valueEn: "1,247", icon: FileText },
  { label: "Votos", labelEn: "Votes", value: "234.567", valueEn: "234,567", icon: Vote },
  { label: "Temas", labelEn: "Topics", value: String(categories.length), valueEn: String(categories.length), icon: Globe },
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

const exampleIdeasEn = [
  {
    label: "Shorten civil court delays",
    text: "Problem: civil trials are far too slow and many people wait years for a ruling. Proposal: set maximum procedural deadlines by law and increase the number of judges. Benefits families, workers and the self-employed who depend on the courts.",
  },
  {
    label: "Improve access to housing",
    text: "Problem: housing is unaffordable for many young people and renters in cities. Proposal: increase the supply of public affordable housing and allocate it by income level. Benefits young people and low-income families.",
  },
  {
    label: "Minimum funding for rural schools",
    text: "Problem: lack of funding is closing public schools in rural areas. Proposal: guarantee by law a minimum budget per pupil, regardless of the municipality. Benefits students and families in small towns.",
  },
  {
    label: "Shorter waits to see a specialist",
    text: "Problem: waiting times to see a specialist in public healthcare are excessive. Proposal: set a legal maximum waiting time and create more specialist posts. Benefits patients and families across the community.",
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
  const { locale, tx } = useI18n()
  const en = locale === "en"
  const ideas = en ? exampleIdeasEn : exampleIdeas
  const quality = useProposalQuality(heroInput)

  // Real proposals first; the demo set only in "Con datos" demo mode.
  const live = useLiveProposals({ sort: "hot", limit: 3 })
  const hasLive = live.total > 0
  const displayTrending = hasLive ? live.proposals : isPopulated ? (en ? trendingProposalsEn : trendingProposals) : []
  const categoryCount = (id: string, demo: number) => (hasLive ? live.countByCategory[id] ?? 0 : isPopulated ? demo : 0)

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
                {tx("GitHub para las leyes.", "GitHub for laws.")}
                <br />
                <span className="text-primary">{tx("Wikipedia para la democracia.", "Wikipedia for democracy.")}</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
                {tx("Una plataforma abierta para ", "An open platform to ")}<strong className="text-foreground font-semibold">{tx("proponer, debatir y votar", "propose, debate and vote on")}</strong>{" "}
                {tx("cambios en las normas que nos afectan.", "changes to the rules that affect us.")}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-12 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
                <Button size="lg" className="cursor-pointer" onClick={focusHeroInput}>
                  <PenLine className="h-4 w-4 mr-2" /> {tx("Proponer una idea", "Propose an idea")}
                </Button>
                <Link href="/proposals">
                  <Button size="lg" variant="outline" className="cursor-pointer w-full">
                    {tx("Explorar propuestas", "Explore proposals")} <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>

              {/* AI Input */}
              <div id="propose" className="animate-fade-in-up scroll-mt-24" style={{ animationDelay: "0.25s" }}>
                <h2 className="font-heading text-2xl font-bold mb-1.5">{tx("¿Qué debería cambiar?", "What should change?")}</h2>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  {tx("Escribe tu idea y la IA te ayudará a convertirla en una propuesta concreta, clara y debatible.", "Write your idea and AI will help you turn it into a concrete, clear proposal people can debate.")}
                </p>
                <div className="border border-border rounded-xl bg-card shadow-sm overflow-hidden">
                  <textarea
                    id="hero-input"
                    aria-label={tx("¿Qué debería cambiar?", "What should change?")}
                    placeholder={tx("Describe el problema, qué cambiarías y a quién beneficiaría.", "Describe the problem, what you would change and who it would help.")}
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
                        <><Loader2 className="h-4 w-4 animate-spin mr-2" /> {tx("Procesando...", "Processing...")}</>
                      ) : (
                        <><Sparkles className="h-4 w-4 mr-2" /> {tx("Generar propuesta", "Generate proposal")}</>
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Example ideas */}
              <div className="mt-5 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
                <p className="text-[10px] font-mono text-muted-foreground mb-2.5 uppercase tracking-widest">{tx("O prueba un ejemplo", "Or try an example")}</p>
                <div className="flex flex-wrap gap-2">
                  {ideas.map((idea) => (
                    <button
                      key={idea.label}
                      onClick={() => handleExampleClick(idea.text)}
                      className="text-xs px-3 py-1.5 rounded-full border border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-all cursor-pointer"
                    >
                      {tx("Ejemplo: ", "Example: ")}{idea.label.charAt(0).toLowerCase() + idea.label.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Hero illustration */}
            <div className="hidden lg:block animate-fade-in-up" style={{ animationDelay: "0.35s" }}>
              <HeroVideo />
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
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">{tx("Cómo funciona", "How it works")}</p>
              <h2 className="display-heading mb-6">
                {tx("De una idea", "From an idea")}
                <br />
                {tx("a una decisión colectiva.", "to a collective decision.")}
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {tx("No necesitas experiencia legal. Escribe con tus propias palabras; la comunidad aporta el resto.", "No legal expertise needed. Write in your own words; the community does the rest.")}
              </p>
            </div>
          </RevealSection>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {[
              { step: "01", title: tx("Propón", "Propose"), desc: tx("Plantea un problema, una mejora o un cambio que te gustaría ver. La IA puede ayudarte a estructurarlo y convertirlo en una propuesta concreta.", "Raise a problem, an improvement or a change you would like to see. AI can help you structure it into a concrete proposal."), img: "01-propon" as const },
              { step: "02", title: tx("Debate", "Debate"), desc: tx("La comunidad aporta argumentos, información y alternativas. Las propuestas evolucionan a partir de las contribuciones de otras personas.", "The community adds arguments, evidence and alternatives. Proposals evolve through other people's contributions."), img: "02-debate" as const },
              { step: "03", title: tx("Vota", "Vote"), desc: tx("Cuando una propuesta está lista, la comunidad puede votar sobre ella mediante un proceso transparente y verificable. Una persona, un voto.", "When a proposal is ready, the community votes on it through a transparent, verifiable process. One person, one vote."), img: "03-vota" as const },
              { step: "04", title: tx("Consulta", "Review"), desc: tx("Todo queda registrado: propuestas, versiones, debate y resultados. La participación no desaparece después de una votación.", "Everything is on record: proposals, versions, debate and results. Participation does not vanish after a vote."), img: "04-consulta" as const },
            ].map((item) => (
              <RevealSection key={item.step}>
                <div className="feature-card-visual h-full">
                  <div className="card-image !aspect-[3/2]">
                    <Visual name={item.img} className="w-full" />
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
            <div className="grid lg:grid-cols-2 gap-x-16 gap-y-12 items-start max-w-6xl mx-auto">
              <div className="lg:col-span-2 order-2">
                <Visual name="05-historial-constitucion" className="rounded-2xl overflow-hidden border border-border shadow-sm" />
              </div>
              <div className="order-1 lg:col-span-2 grid lg:grid-cols-2 gap-x-16 gap-y-8">
              <div className="max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">{tx("Por qué «GitHub para las leyes»", "Why “GitHub for laws”")}</p>
                <h2 className="display-heading mb-6">
                  {tx("Las leyes también", "Laws can have")}
                  <br />
                  <span className="text-primary">{tx("pueden tener historial.", "a version history too.")}</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  {tx("Propón un cambio. Discútelo. Modifícalo. Vótalo. Y consulta en cualquier momento cómo ha evolucionado, quién lo ha propuesto y por qué.", "Propose a change. Discuss it. Improve it. Vote on it. And see at any time how it evolved, who proposed it and why.")}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/constitution">
                    <Button size="lg" className="cursor-pointer">
                      {tx("Enmendar la Constitución", "Amend the Constitution")} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/amendments">
                    <Button variant="outline" size="lg" className="cursor-pointer">{tx("Ver enmiendas", "See amendments")}</Button>
                  </Link>
                </div>
              </div>
              <div>

                <div className="space-y-4">
                  {[
                    { icon: GitCommit, label: tx("Versiones", "Versions"), desc: tx("Cada enmienda queda registrada como un cambio sobre el texto: qué se añade y qué se elimina.", "Every amendment is recorded as a change to the text: what is added and what is removed.") },
                    { icon: Users, label: tx("Autoría y contribuciones", "Authorship and contributions"), desc: tx("Se ve quién propone, quién aporta argumentos y cómo mejora la propuesta con cada aportación.", "See who proposes, who contributes arguments and how each contribution improves the proposal.") },
                    { icon: History, label: tx("Trazabilidad", "Traceability"), desc: tx("Debate, votación y resultado quedan vinculados a cada versión. Nada se reescribe en silencio.", "Debate, vote and result stay linked to each version. Nothing is silently rewritten.") },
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

              </div>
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
                  <div className="stat-number">{en ? stat.valueEn : stat.value}</div>
                  <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mt-1">{en ? stat.labelEn : stat.label}</div>
                </div>
              ))}
            </div>
            <p className="text-center mt-8">
              <Badge variant="outline" className="text-[10px] font-mono uppercase tracking-wider">{tx("Datos de demostración", "Demo data")}</Badge>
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
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">{tx("Señales", "Signals")}</p>
                <h2 className="display-heading mb-6">
                  {tx("Donde empiezan", "Where proposals")}
                  <br />
                  {tx("las propuestas.", "begin.")}
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  {tx("Una señal es una idea en su forma más simple: algo que alguien cambiaría. Con suficientes apoyos, se convierte en una propuesta que la comunidad puede desarrollar.", "A signal is an idea in its simplest form: something someone would change. With enough support, it becomes a proposal the community can develop.")}
                </p>

              </div>

              <div className="space-y-3">
                {(isPopulated ? [
                  { text: tx("Los juicios tardan demasiado. Justicia retrasada es justicia negada.", "Trials take far too long. Justice delayed is justice denied."), supports: 127, category: "Justicia", status: "signal" },
                  { text: tx("El alquiler es inaccesible en mi ciudad. Necesitamos control de alquileres.", "Rent is unaffordable in my city. We need rent control."), supports: 89, category: "Política Económica", status: "idea" },
                  { text: tx("Venden mis datos sin mi consentimiento.", "My data is sold without my consent."), supports: 341, category: "Derechos Digitales", status: "proposal" },
                  { text: tx("Los colegios públicos necesitan más financiación. Los profesores merecen un salario justo.", "Public schools need more funding. Teachers deserve a fair salary."), supports: 203, category: "Educación", status: "idea" },
                  { text: tx("La política climática es solo palabras y ninguna acción.", "Climate policy is all talk and no action."), supports: 156, category: "Medio Ambiente", status: "idea" },
                  { text: tx("Los políticos no deberían servir más de dos mandatos.", "Politicians should not serve more than two terms."), supports: 412, category: "Gobernanza", status: "proposal" },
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
                        <Badge variant="outline" className="text-[10px] font-mono">{categoryLabel(signal.category, locale)}</Badge>
                        <Badge variant={signal.status === "proposal" ? "default" : "secondary"} className="text-[10px] font-mono capitalize">
                          {signal.status === "signal" ? tx("Señal", "Signal") : signal.status === "idea" ? "Idea · 50+" : tx("Propuesta · 500+", "Proposal · 500+")}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
                {!isPopulated && (
                  <div className="text-center py-16 border border-dashed border-border rounded-xl">
                    <PenLine className="h-8 w-8 icon-mono mx-auto mb-3" />
                    <h3 className="font-heading font-semibold mb-1">{tx("No hay señales todavía", "No signals yet")}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{tx("Sé el primero en contar qué cambiarías.", "Be the first to say what you would change.")}</p>
                    <Button className="cursor-pointer" onClick={focusHeroInput}>
                      <PenLine className="h-4 w-4 mr-2" /> {tx("Proponer una idea", "Propose an idea")}
                    </Button>
                  </div>
                )}
                {isPopulated && (
                  <div className="text-center mt-4">
                    <Link href="/proposals">
                      <Button variant="outline" className="cursor-pointer">
                        {tx("Ver todas las señales", "See all signals")} <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
            <Visual name="06-senales" className="max-w-6xl mx-auto mt-16 rounded-2xl overflow-hidden border border-border shadow-sm" />
          </RevealSection>
        </div>
      </section>

      {/* ==================== SHOWCASE — Active proposals ==================== */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="flex items-end justify-between mb-12 max-w-5xl mx-auto">
              <div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-2">{tx("Propuestas activas", "Active proposals")}</p>
                <h2 className="font-heading text-3xl md:text-4xl font-bold">{tx("En debate ahora", "Being debated now")}</h2>
              </div>
              <Link href="/proposals" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                {tx("Ver todas", "See all")} <ArrowRight className="h-4 w-4" />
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
                <h3 className="font-heading text-xl font-semibold mb-2">{tx("Aún no hay propuestas", "No proposals yet")}</h3>
                <p className="text-sm text-muted-foreground mb-6">{tx("Sé el primero en proponer un cambio.", "Be the first to propose a change.")}</p>
                <Button className="cursor-pointer" onClick={focusHeroInput}>
                  <Sparkles className="h-4 w-4 mr-2" /> {tx("Crear la primera propuesta", "Create the first proposal")}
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
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">{tx("Temas", "Topics")}</p>
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">{tx("Explora lo que la comunidad está proponiendo", "Explore what the community is proposing")}</h2>
              <p className="text-lg text-muted-foreground">
                {tx("De la sanidad a los derechos digitales: encuentra los temas que te importan.", "From healthcare to digital rights: find the topics you care about.")}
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
                    <h3 className="font-heading font-semibold text-sm mb-0.5 group-hover:text-foreground transition-colors">{en ? cat.nameEn : cat.name}</h3>
                    <p className="text-[10px] text-muted-foreground font-mono">
                      {categoryCount(cat.id, cat.proposals) === 1 ? tx("1 propuesta", "1 proposal") : `${categoryCount(cat.id, cat.proposals)} ${tx("propuestas", "proposals")}`}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/proposals">
              <Button variant="outline" size="lg" className="cursor-pointer">
                {tx("Ver todas las propuestas", "See all proposals")} <ArrowRight className="h-4 w-4 ml-2" />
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
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">{tx("Principios", "Principles")}</p>
              <h2 className="display-heading mb-6">
                {tx("La democracia también necesita buenas herramientas.", "Democracy needs good tools too.")}
              </h2>
            </div>
          </RevealSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {[
              { title: tx("Abierta", "Open"), desc: tx("Código abierto y estándares abiertos, para que la tecnología pueda ser auditada y mejorada por la comunidad.", "Open source and open standards, so the community can audit and improve the technology."), img: "07-icono-abierta" as const },
              { title: tx("Transparente", "Transparent"), desc: tx("Las propuestas y sus versiones pueden consultarse y seguirse a lo largo del tiempo.", "Proposals and their versions can be read and followed over time."), img: "08-icono-transparente" as const },
              { title: tx("Participativa", "Participatory"), desc: tx("No solo puedes votar. Puedes proponer, argumentar, mejorar y contribuir.", "You don't just vote. You can propose, argue, improve and contribute."), img: "09-icono-participativa" as const },
              { title: tx("Verificable", "Verifiable"), desc: tx("Las votaciones usan tecnología diseñada para ofrecer garantías de seguridad, privacidad e integridad de los resultados.", "Votes use technology designed to guarantee security, privacy and the integrity of results."), img: "10-icono-verificable" as const },
            ].map((item) => (
              <RevealSection key={item.title}>
                <div className="feature-card-visual h-full">
                  <div className="card-body">
                    <Visual name={item.img} className="w-20 h-20 mb-5" />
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
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">{tx("Infraestructura abierta", "Open infrastructure")}</p>
                <h2 className="display-heading mb-6">
                  {tx("Código abierto", "Open source")}
                  <br />
                  <span className="text-primary">{tx("para innovar en democracia.", "for democratic innovation.")}</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  {tx("Amendo combina participación, deliberación y votación en una plataforma de código abierto.", "Amendo combines participation, deliberation and voting in one open-source platform.")}
                </p>
                <p className="text-base text-muted-foreground leading-relaxed mb-6">
                  {tx("Puedes usarla para experimentar con nuevas formas de participación, adaptar sus procesos a diferentes comunidades y construir sobre la tecnología existente.", "Use it to experiment with new forms of participation, adapt its processes to different communities and build on existing technology.")}
                </p>
                <p className="text-[11px] font-mono text-muted-foreground/70 mb-8">{tx("AGPL-3.0 · Contenido CC BY 4.0", "AGPL-3.0 · Content CC BY 4.0")}</p>
                <div className="flex flex-wrap gap-3">
                  <a href="https://github.com/democracyproject" target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="cursor-pointer">
                      <Github className="h-4 w-4 mr-2" /> GitHub
                    </Button>
                  </a>
                  <Link href="/how-it-works">
                    <Button variant="outline" className="cursor-pointer">{tx("Cómo funciona", "How it works")}</Button>
                  </Link>
                  <Link href="/manifesto">
                    <Button variant="outline" className="cursor-pointer">{tx("Manifiesto", "Manifesto")}</Button>
                  </Link>
                </div>
              </div>

              <div className="terminal-card">
                <div className="terminal-header">
                  <div className="terminal-dot" style={{ background: "#ff5f57" }} />
                  <div className="terminal-dot" style={{ background: "#febc2e" }} />
                  <div className="terminal-dot" style={{ background: "#28c840" }} />
                  <span className="text-[10px] font-mono text-white/30 ml-2">{tx("amendo — manifiesto", "amendo — manifesto")}</span>
                </div>
                <div className="terminal-body">
                  <p className="comment"># amendo v1.0</p>
                  <p className="comment"># {tx("GitHub para las leyes. Wikipedia para la democracia.", "GitHub for laws. Wikipedia for democracy.")}</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">describe</span> --vision</p>
                  <p className="highlight">&gt; {tx("Las normas pueden evolucionar como el software abierto —", "Rules can evolve like open-source software —")}</p>
                  <p className="highlight">&gt; {tx("transparentes, colaborativas, versionadas, auditables.", "transparent, collaborative, versioned, auditable.")}</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">cat</span> --flow</p>
                  <p>&gt; {tx("Propón → Debate → Vota → Consulta", "Propose → Debate → Vote → Review")}</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">list</span> --principles</p>
                  <p>&gt; {tx("1. Una persona = un voto.", "1. One person = one vote.")}</p>
                  <p>&gt; {tx("2. La IA ayuda a redactar; la comunidad decide.", "2. AI helps draft; the community decides.")}</p>
                  <p>&gt; {tx("3. Cada proceso es transparente y verificable.", "3. Every process is transparent and verifiable.")}</p>
                  <p>&gt; {tx("4. Cada cambio deja historial.", "4. Every change leaves a history.")}</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">git</span> clone amendo<span className="animate-terminal-blink">_</span></p>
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
              {tx("¿Qué cambiarías tú?", "What would you change?")}
            </h2>
            <p className="text-lg mb-10 text-background/50 max-w-xl mx-auto leading-relaxed">
              {tx("Propón una idea, aporta argumentos a las de otras personas o vota las que estén listas.", "Propose an idea, add arguments to other people's, or vote on the ones that are ready.")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="secondary"
                className="cursor-pointer font-semibold text-base px-8 py-6"
                onClick={focusHeroInput}
              >
                <PenLine className="h-5 w-5 mr-2" />
                {tx("Proponer una idea", "Propose an idea")}
              </Button>
              <Link href="/proposals">
                <Button size="lg" variant="outline" className="cursor-pointer font-semibold border-background/20 text-background hover:bg-background/10 bg-transparent text-base px-8 py-6">
                  {tx("Explorar propuestas", "Explore proposals")} <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-xs font-mono text-background/30 uppercase tracking-wider">
              {(en ? ["Open source", "1 person = 1 vote", "Transparent", "Free", "AGPL-3.0"] : ["Código abierto", "1 persona = 1 voto", "Transparente", "Gratuito", "AGPL-3.0"]).map((text) => (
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
