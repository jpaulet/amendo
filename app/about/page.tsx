import { createMetadata } from "@/lib/seo"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Shield, Users, Eye, Heart, Scale, Globe, Image } from "lucide-react"

export const metadata = createMetadata({
  title: "About",
  description: "Democracy Project is a movement to put lawmaking power in the hands of citizens. Propose, discuss, and vote on the rules that shape your life.",
  path: "/about",
})

const values = [
  { icon: Shield, title: "Trust", description: "Every vote is verified and counted correctly. Mathematical guarantees protect the process, not just promises." },
  { icon: Eye, title: "Transparency", description: "Every process is publicly auditable. If citizens can't see how it works, they can't trust it." },
  { icon: Users, title: "Inclusivity", description: "Every voice matters. Tiered verification ensures both accessibility and integrity." },
  { icon: Heart, title: "Privacy", description: "Your vote is completely secret. Not even the platform can see how you voted. That's a guarantee, not a policy." },
  { icon: Scale, title: "Equality", description: "1 person = 1 vote. Always. No exceptions. Your voice has the same weight as everyone else's." },
  { icon: Globe, title: "Global", description: "Adapted to 10+ countries' legal frameworks. Democracy has no borders." },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
            <div className="max-w-lg">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">About the Movement</p>
              <h1 className="display-heading mb-6">
                A political act for
                <br />
                <span className="text-primary">collective intelligence</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Democracy Project is more than software. It is a movement to reshape how democracies function —
                where every citizen can author, not just vote on, the rules that govern them.
              </p>
            </div>
            <div className="illustration-placeholder">
              <div className="illustration-label">
                <Image className="h-8 w-8 mx-auto mb-3 opacity-30" />
                <p>Illustration: The movement</p>
                <p className="text-[9px] mt-1 opacity-60">Citizens coming together for collective governance</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Our Mission</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-6 leading-tight">
            Laws should evolve the way the world does: transparently, collaboratively, and with every voice heard.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            We build the tools that make this possible — where AI removes the barrier of legal jargon
            and citizens work together to create a living, evolving constitution.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="narrative-section">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Our Values</p>
            <h2 className="display-heading">What we stand for.</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value) => (
              <div key={value.title} className="feature-card-visual">
                <div className="card-image !aspect-[16/8]">
                  <div className="illustration-label">
                    <Image className="h-5 w-5 mx-auto mb-1 opacity-30" />
                    <p className="text-[9px]">{value.title}</p>
                  </div>
                </div>
                <div className="card-body">
                  <value.icon className="h-5 w-5 icon-mono mb-3" />
                  <h3 className="font-heading font-bold text-lg mb-2">{value.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Five Pillars */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Architecture</p>
            <h2 className="display-heading mb-6">The five pillars.</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Verified Voting", subtitle: "Trust Layer", desc: "Every vote is recorded securely, anonymously, and verifiably. Mathematically guaranteed — not just policy." },
              { title: "Civic Participation", subtitle: "Governance Layer", desc: "Structured governance cycles, seasonal voting, and real legislative teeth. Votes can become law." },
              { title: "Full Transparency", subtitle: "Accountability Layer", desc: "Every process is auditable. Nothing hidden, no black boxes. If the platform fails, the ideas survive." },
              { title: "AI Translation", subtitle: "Accessibility Layer", desc: "Translates citizen language into legal language. Estimates budgets, identifies conflicts, reviews compatibility." },
              { title: "A Movement", subtitle: "Legitimacy Layer", desc: "Not a tool for politics — it is participatory democracy. Builds coalitions with civic organizations." },
            ].map((pillar) => (
              <Card key={pillar.title} className="hover:shadow-md transition-all rounded-xl">
                <CardContent className="p-6">
                  <h3 className="font-heading font-bold text-lg mb-0.5">{pillar.title}</h3>
                  <p className="text-xs text-primary font-medium mb-3">{pillar.subtitle}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{pillar.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Who We Serve — with illustration */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
            <div className="max-w-lg">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Audiences</p>
              <h2 className="display-heading mb-8">Who we serve.</h2>
              <div className="space-y-6">
                {[
                  { audience: "For Citizens", message: "Shape the rules that govern you.", logic: "Empowerment — you have real power here." },
                  { audience: "For Institutions", message: "Zero impugnations. 3x participation.", logic: "Legal credibility — solve the compliance problem." },
                  { audience: "For Developers", message: "Open-source. API-first. Auditable.", logic: "Technical credibility — join from the code up." },
                  { audience: "For Policymakers", message: "The Wikipedia of law, citizen-authored.", logic: "Legitimacy — augment representative democracy." },
                ].map((item) => (
                  <div key={item.audience} className="border-l-2 border-border pl-6 hover:border-foreground/30 transition-colors">
                    <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-1">{item.audience}</p>
                    <p className="font-heading font-bold text-lg mb-0.5">&ldquo;{item.message}&rdquo;</p>
                    <p className="text-sm text-muted-foreground">{item.logic}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="illustration-placeholder">
              <div className="illustration-label">
                <Image className="h-8 w-8 mx-auto mb-3 opacity-30" />
                <p>Illustration: Our audiences</p>
                <p className="text-[9px] mt-1 opacity-60">Citizens, institutions, developers, policymakers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Architecture */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Platform</p>
            <h2 className="display-heading mb-6">The ecosystem.</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { name: "WikiConstitution", desc: "Browse, compare, and propose changes to the living constitutional document with full version history and diff view." },
              { name: "AI Law Lab", desc: "The AI Policy Engine that translates plain-language frustrations into structured policy proposals and formal legal text." },
              { name: "Civic Seasons", desc: "Four-month governance cycles: Signal collection, Idea formation, Proposal development, and Seasonal vote." },
              { name: "Civitas Protocol", desc: "The voting and governance layer — verified, anonymous, one person = one vote. Powered by Vocdoni." },
            ].map((item) => (
              <div key={item.name} className="feature-card-visual">
                <div className="card-image !aspect-[16/8]">
                  <div className="illustration-label">
                    <Image className="h-5 w-5 mx-auto mb-1 opacity-30" />
                    <p className="text-[9px]">{item.name}</p>
                  </div>
                </div>
                <div className="card-body">
                  <h3 className="font-heading font-bold text-lg mb-2">{item.name}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Governance Pipeline */}
      <section className="narrative-section">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Pipeline</p>
            <h2 className="display-heading mb-6">From frustration to law.</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Every law starts as a citizen frustration. The pipeline transforms raw signals into formal legislation through collective intelligence.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-px bg-border rounded-2xl overflow-hidden">
            {[
              { stage: "Signal", threshold: "0+", desc: "A plain-language frustration. No expertise needed. 280 characters." },
              { stage: "Idea", threshold: "50+", desc: "Structured by AI into a problem statement with category and context." },
              { stage: "Proposal", threshold: "500+", desc: "Full 9-section policy package: budget, legal changes, KPIs." },
              { stage: "Law", threshold: "5,000+", desc: "Formal legal text. Expert reviewed. Ready for seasonal vote." },
            ].map((item) => (
              <div key={item.stage} className="bg-card p-8 text-center">
                <div className="font-mono text-xs text-muted-foreground mb-2">{item.threshold} supports</div>
                <h3 className="font-heading font-bold text-2xl mb-2">{item.stage}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* d/ACC Framework */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Philosophy</p>
            <h2 className="display-heading mb-6">d/acc framework.</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Deliberate technology choices that strengthen democratic systems.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { letter: "d", word: "Decentralized", desc: "No single point of control. Open-source, community-governed." },
              { letter: "d", word: "Democratic", desc: "One person, one vote. Power distributed, never concentrated." },
              { letter: "d", word: "Differential", desc: "Technology that strengthens defense over offense, cooperation over control." },
              { letter: "d", word: "Defensive", desc: "Infrastructure that protects democratic institutions, not undermines them." },
            ].map((item, i) => (
              <Card key={i} className="hover:shadow-md transition-all rounded-xl">
                <CardContent className="p-6 text-center">
                  <div className="font-mono text-4xl font-bold text-primary mb-2">{item.letter}/</div>
                  <h3 className="font-heading font-bold text-base mb-2">{item.word}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Competitive Landscape */}
      <section className="narrative-section">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Landscape</p>
            <h2 className="display-heading mb-6">Why Democracy Project?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              No other platform combines AI-powered policy translation + verified voting + seasonal governance + open-source + 1 person = 1 vote.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-border rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left p-4 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Platform</th>
                  <th className="text-left p-4 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Strength</th>
                  <th className="text-left p-4 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Limitation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  { name: "Decidim", strength: "Strong community", limit: "No AI, no verified voting" },
                  { name: "Change.org", strength: "Massive scale", limit: "No legislative pipeline, symbolic only" },
                  { name: "Polis", strength: "Novel methodology", limit: "No proposal pipeline, no voting" },
                  { name: "Consul", strength: "EU adoption", limit: "No AI, limited voting" },
                  { name: "Aragon", strength: "Blockchain-native", limit: "Token-weighted, not 1p1v" },
                ].map((row) => (
                  <tr key={row.name}>
                    <td className="p-4 font-medium">{row.name}</td>
                    <td className="p-4 text-muted-foreground">{row.strength}</td>
                    <td className="p-4 text-muted-foreground">{row.limit}</td>
                  </tr>
                ))}
                <tr className="bg-foreground/5">
                  <td className="p-4 font-bold">Democracy Project</td>
                  <td className="p-4 font-medium" colSpan={2}>AI + Verified Voting + Seasonal Governance + Open Source + 1 Person = 1 Vote</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bottom */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-6">Built on proven technology</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Open-source infrastructure (AGPL-3.0). Citizen content under CC BY 4.0.
            The technology works so you don&apos;t have to think about it.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {["Every vote verified", "Completely anonymous", "Publicly auditable", "Privacy by design", "GDPR Compliant", "1 Person = 1 Vote", "Open Source"].map((tag) => (
              <Badge key={tag} variant="outline" className="text-sm py-1.5 px-4">{tag}</Badge>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
