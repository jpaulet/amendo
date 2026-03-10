"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ProposalCard } from "@/components/proposal-card"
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
    title: "Universal Basic Income Amendment",
    description: "Establish a constitutional right to basic income for all citizens, ensuring economic security and dignity.",
    category: "Economic Policy",
    upvotes: 1247, downvotes: 89, author: "Sarah Chen",
    createdAt: "2026-02-15", status: "trending", views: 12847, comments: 156,
    trending: true, viral: false, timeLeft: "23 days left",
  },
  {
    id: "2",
    title: "Digital Privacy Protection Act",
    description: "Strengthen constitutional protections for digital privacy and data rights in the age of AI and surveillance.",
    category: "Digital Rights & Privacy",
    upvotes: 892, downvotes: 34, author: "Alex Rodriguez",
    createdAt: "2026-02-14", status: "trending", views: 8934, comments: 89,
    trending: true, viral: true, timeLeft: "24 days left",
  },
  {
    id: "3",
    title: "Climate Action Constitutional Mandate",
    description: "Require government action on climate change as a constitutional duty, with enforceable targets.",
    category: "Environmental Protection",
    upvotes: 756, downvotes: 123, author: "Dr. Emily Watson",
    createdAt: "2026-02-13", status: "trending", views: 6789, comments: 67,
    trending: false, viral: false, timeLeft: "25 days left",
  },
]

const recentProposals = [
  {
    id: "4",
    title: "Healthcare as a Human Right Amendment",
    description: "Establish universal healthcare access as a fundamental constitutional right for all citizens.",
    category: "Healthcare & Wellbeing",
    upvotes: 423, downvotes: 67, author: "Dr. Maria Santos",
    createdAt: "2026-03-06", status: "active", views: 3456, comments: 34, timeLeft: "29 days left",
  },
  {
    id: "5",
    title: "Education Funding Equality Act",
    description: "Ensure equal funding for all public schools regardless of local property tax revenues.",
    category: "Education & Research",
    upvotes: 234, downvotes: 23, author: "Teachers Union",
    createdAt: "2026-03-07", status: "active", views: 2134, comments: 19, timeLeft: "29 days left",
  },
]

const stats = [
  { label: "Citizens", value: "47,892", icon: Users },
  { label: "Proposals", value: "1,247", icon: FileText },
  { label: "Votes Cast", value: "234,567", icon: Vote },
  { label: "Countries", value: "10+", icon: Globe },
]

const exampleIdeas = [
  "Trials take too long.",
  "Rent is unaffordable in my city.",
  "Public schools need better funding.",
  "I can't see a doctor without waiting months.",
  "My data is being sold without my consent.",
  "Climate policy is all talk and no action.",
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
  const router = useRouter()
  const [heroInput, setHeroInput] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const { requireAuth, AuthDialog } = useAuthGate()
  const { selectedCountry } = useApp()
  const { isPopulated } = useAdmin()

  const displayTrending = isPopulated ? trendingProposals : []
  const displayRecent = isPopulated ? recentProposals : []
  const displayStats = isPopulated
    ? stats
    : stats.map((s) => ({ ...s, value: s.label === "Countries" ? "10+" : "0" }))

  const handleHeroGenerate = async () => {
    if (!heroInput.trim()) return
    if (!requireAuth("proposal")) return
    setIsGenerating(true)
    setTimeout(() => {
      router.push(`/ai-lab?idea=${encodeURIComponent(heroInput)}&country=${selectedCountry}`)
    }, 600)
  }

  const handleExampleClick = (example: string) => {
    setHeroInput(example)
    document.getElementById("hero-input")?.focus()
  }

  return (
    <div className="min-h-screen">
      <AuthDialog />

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
                  <span>GitHub for Laws. Wikipedia for Democracy.</span>
                </div>
              </div>

              <h1 className="display-heading mb-6 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
                What should
                <br />
                <span className="text-primary">change?</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
                Tell us what frustrates you. The AI will help turn it into a real proposal.
                The community debates, votes, and together we shape the rules that govern us.
              </p>

              {/* AI Input */}
              <div className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
                <div className="border border-border rounded-xl bg-card shadow-sm overflow-hidden">
                  <textarea
                    id="hero-input"
                    placeholder='What frustrates you? e.g. "Trials take too long" or "Rent is unaffordable"'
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
                        <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Processing...</>
                      ) : (
                        <><Sparkles className="h-4 w-4 mr-2" /> Generate Proposal</>
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Example ideas */}
              <div className="mt-5 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
                <p className="text-[10px] font-mono text-muted-foreground mb-2.5 uppercase tracking-widest">Try an example</p>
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
                  <p>Hero illustration</p>
                  <p className="text-[9px] mt-1 opacity-60">Citizens collaborating on governance</p>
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
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">The Problem</p>
                <h2 className="display-heading mb-6">
                  Laws shape every aspect of our lives.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  Yet citizens have almost no say in writing them. Democracy today is a periodic event — a vote every few years for representatives who operate with near-total autonomy.
                </p>
                <p className="text-base text-muted-foreground leading-relaxed mb-8">
                  The gap between citizen frustration and legislative action is enormous. Most people feel it. Few have the tools to do anything about it.
                </p>
                <Link href="/manifesto">
                  <Button variant="outline" size="lg" className="cursor-pointer">
                    Read the manifesto <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
              <div className="illustration-placeholder">
                <div className="illustration-label">
                  <Image className="h-8 w-8 mx-auto mb-3 opacity-30" />
                  <p>Illustration: The disconnect</p>
                  <p className="text-[9px] mt-1 opacity-60">Citizens separated from the legislative process</p>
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
                  <p>Illustration: The pipeline</p>
                  <p className="text-[9px] mt-1 opacity-60">Signal → Idea → Proposal → Law transformation</p>
                </div>
              </div>
              <div className="order-1 lg:order-2 max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">The Solution</p>
                <h2 className="display-heading mb-6">
                  From frustration
                  <br />
                  <span className="text-primary">to legislation.</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  Democracy Project transforms citizen frustrations into actionable legislation through collective intelligence. AI translates, the community debates, everyone votes equally.
                </p>

                <div className="space-y-4">
                  {[
                    { num: "50+", label: "Signal → Idea", desc: "AI structures your frustration into a problem statement" },
                    { num: "500+", label: "Idea → Proposal", desc: "Full 9-section policy package with budget and KPIs" },
                    { num: "5,000+", label: "Proposal → Law", desc: "Formal legal text, expert reviewed, seasonal vote" },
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
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Process</p>
              <h2 className="display-heading mb-6">
                From signal to law
                <br />
                in four steps.
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                No legal expertise needed. Write in your own words, and the community takes it from there.
              </p>
            </div>
          </RevealSection>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {[
              { step: "01", title: "Signal", desc: "Share what frustrates you in plain words — 280 characters, no jargon. When 50 citizens support it, AI structures it into an Idea.", icon: PenLine, img: "Citizens sharing frustrations" },
              { step: "02", title: "Propose", desc: "AI generates a full 9-section policy package: legal changes, budget, KPIs. The community discusses and refines.", icon: Sparkles, img: "AI structuring policy" },
              { step: "03", title: "Vote", desc: "Every citizen votes equally, anonymously, and verifiably. One person = one vote. Always.", icon: Vote, img: "Verified anonymous voting" },
              { step: "04", title: "Incorporate", desc: "Approved proposals become amendments to the WikiConstitution. Versioned, auditable, permanent.", icon: CheckCircle2, img: "Living constitution evolving" },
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
            <p>Full-width illustration: The Democracy Project ecosystem</p>
            <p className="text-[9px] mt-1 opacity-60">Platform overview showing signals, proposals, voting, and constitution</p>
          </div>
        </div>
      </div>

      {/* ==================== LIVING FEED — Signals ==================== */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <RevealSection>
            <div className="grid lg:grid-cols-2 gap-16 items-start max-w-6xl mx-auto">
              <div className="max-w-lg">
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Live feed</p>
                <h2 className="display-heading mb-6">
                  What citizens
                  <br />
                  are saying.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  Real frustrations from real people. Every signal is the seed of a potential law. Support the ones that matter to you.
                </p>

                <div className="illustration-placeholder illustration-placeholder-wide">
                  <div className="illustration-label">
                    <Image className="h-6 w-6 mx-auto mb-2 opacity-30" />
                    <p>Illustration: Signal feed</p>
                    <p className="text-[9px] mt-1 opacity-60">Community activity visualization</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {(isPopulated ? [
                  { text: "Trials take too long. Justice delayed is justice denied.", supports: 127, category: "Justice", status: "signal" },
                  { text: "Rent is unaffordable in my city. We need rent control.", supports: 89, category: "Economic Policy", status: "idea" },
                  { text: "My data is being sold without my consent.", supports: 341, category: "Digital Rights", status: "proposal" },
                  { text: "Public schools need better funding. Teachers deserve fair pay.", supports: 203, category: "Education", status: "idea" },
                  { text: "Climate policy is all talk and no action.", supports: 156, category: "Environment", status: "idea" },
                  { text: "Politicians should not serve more than two terms.", supports: 412, category: "Governance", status: "proposal" },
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
                          {signal.status === "signal" ? "Signal" : signal.status === "idea" ? "Idea · 50+" : "Proposal · 500+"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
                {!isPopulated && (
                  <div className="text-center py-16 border border-dashed border-border rounded-xl">
                    <PenLine className="h-8 w-8 icon-mono mx-auto mb-3" />
                    <h3 className="font-heading font-semibold mb-1">No signals yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">Be the first to share what frustrates you.</p>
                    <Button
                      className="cursor-pointer"
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: "smooth" })
                        setTimeout(() => document.getElementById("hero-input")?.focus(), 500)
                      }}
                    >
                      <PenLine className="h-4 w-4 mr-2" /> Share a signal
                    </Button>
                  </div>
                )}
                {isPopulated && (
                  <div className="text-center mt-4">
                    <Link href="/proposals">
                      <Button variant="outline" className="cursor-pointer">
                        View all signals <ChevronRight className="h-4 w-4 ml-1" />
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
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Principles</p>
              <h2 className="display-heading mb-6">
                Built on trust,
                <br />
                not promises.
              </h2>
            </div>
          </RevealSection>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: Scale,
                title: "Collective voice",
                desc: "Every proposal is shaped by the community. The best ideas rise through merit, not money or connections.",
                img: "Community collaboration",
              },
              {
                icon: Shield,
                title: "Equal by design",
                desc: "One person, one vote. Always. No exceptions. Your voice has the same weight as everyone else's.",
                img: "Equality in action",
              },
              {
                icon: Eye,
                title: "Nothing hidden",
                desc: "Every vote, every process, every decision is transparent and verifiable. Trust is built into the system.",
                img: "Full transparency",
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
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-2">Live proposals</p>
                <h2 className="font-heading text-3xl md:text-4xl font-bold">What citizens are proposing</h2>
              </div>
              <Link href="/proposals" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                View all <ArrowRight className="h-4 w-4" />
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
                <h3 className="font-heading text-xl font-semibold mb-2">No proposals yet</h3>
                <p className="text-sm text-muted-foreground mb-6">Be the first to propose a constitutional change.</p>
                <Button
                  className="cursor-pointer"
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: "smooth" })
                    setTimeout(() => document.getElementById("hero-input")?.focus(), 500)
                  }}
                >
                  <Sparkles className="h-4 w-4 mr-2" /> Create the first proposal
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
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">Topics</p>
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Explore by category</h2>
              <p className="text-lg text-muted-foreground">
                From healthcare to digital rights — find the issues that matter to you.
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
                    <p className="text-[10px] text-muted-foreground font-mono">{cat.proposals} proposals</p>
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
                    <p>Create a proposal</p>
                  </div>
                </div>
                <CardContent className="p-8">
                  <Sparkles className="h-6 w-6 icon-mono mb-4 group-hover:text-foreground transition-colors" />
                  <h3 className="font-heading font-bold text-xl mb-2">Create a proposal</h3>
                  <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                    Got a frustration? Write it in your own words and let AI draft the policy proposal. No legal expertise needed.
                  </p>
                  <Button
                    size="lg"
                    className="cursor-pointer w-full"
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: "smooth" })
                      setTimeout(() => document.getElementById("hero-input")?.focus(), 500)
                    }}
                  >
                    Start writing <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
              <Card className="border hover:border-foreground/20 transition-all group overflow-hidden rounded-2xl">
                <div className="aspect-[16/10] bg-muted flex items-center justify-center">
                  <div className="illustration-label">
                    <Image className="h-6 w-6 mx-auto mb-2 opacity-30" />
                    <p>Join the movement</p>
                  </div>
                </div>
                <CardContent className="p-8">
                  <Users className="h-6 w-6 icon-mono mb-4 group-hover:text-foreground transition-colors" />
                  <h3 className="font-heading font-bold text-xl mb-2">Join the movement</h3>
                  <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                    Be part of a growing community of citizens shaping democracy together. Your voice matters.
                  </p>
                  <Link href="/sign-up">
                    <Button variant="outline" size="lg" className="cursor-pointer w-full">
                      Participate <ArrowRight className="h-4 w-4 ml-2" />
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
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">The Vision</p>
                <h2 className="display-heading mb-6">
                  Open-source
                  <br />
                  lawmaking.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  Every great open-source project began as a small, impractical-seeming project by a handful of committed people. Linux, Wikipedia, GitHub — they succeeded because they were right about a fundamental shift in collaboration.
                </p>
                <p className="text-base text-muted-foreground leading-relaxed mb-8">
                  Democracy Project is betting that the same shift is now happening in governance.
                </p>
                <Link href="/manifesto">
                  <Button variant="outline" size="lg" className="cursor-pointer">
                    Read the full manifesto <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>

              <div className="terminal-card">
                <div className="terminal-header">
                  <div className="terminal-dot" style={{ background: "#ff5f57" }} />
                  <div className="terminal-dot" style={{ background: "#febc2e" }} />
                  <div className="terminal-dot" style={{ background: "#28c840" }} />
                  <span className="text-[10px] font-mono text-white/30 ml-2">democracy-project — manifesto</span>
                </div>
                <div className="terminal-body">
                  <p className="comment"># democracy-project v1.0</p>
                  <p className="comment"># GitHub for Laws. Wikipedia for Democracy.</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">describe</span> --vision</p>
                  <p className="highlight">&gt; Law should evolve like open-source software —</p>
                  <p className="highlight">&gt; transparent, collaborative, versioned, auditable,</p>
                  <p className="highlight">&gt; community-driven.</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">cat</span> --pipeline</p>
                  <p>&gt; Signal (50+) → Idea (500+) → Proposal (5000+) → Law</p>
                  <br />
                  <p><span className="cmd">$</span> <span className="accent">list</span> --principles</p>
                  <p>&gt; 1. One person = one vote. Non-negotiable.</p>
                  <p>&gt; 2. AI removes the barrier of legal jargon.</p>
                  <p>&gt; 3. Every process is transparent and verifiable.</p>
                  <p>&gt; 4. We say &apos;Citizen&apos; — never &apos;User&apos;.</p>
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
              Democracy is not
              <br />
              a spectator sport.
            </h2>
            <p className="text-lg mb-10 text-background/50 max-w-xl mx-auto leading-relaxed">
              The world needs citizens who don&apos;t just vote, but who write the laws.
              Start today. Your frustration could become constitutional text.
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
                Write your signal
              </Button>
              <Link href="/about">
                <Button size="lg" variant="outline" className="cursor-pointer font-semibold border-background/20 text-background hover:bg-background/10 bg-transparent text-base px-8 py-6">
                  Learn more <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-xs font-mono text-background/30 uppercase tracking-wider">
              {["Open Source", "1 Person = 1 Vote", "Fully Transparent", "100% Free", "AGPL-3.0"].map((text) => (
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
