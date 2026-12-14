import { createMetadata } from "@/lib/seo"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  FileText, MessageCircle, Vote, CheckCircle2, Sparkles,
  Shield, Users, Eye, Heart, ArrowRight,
} from "lucide-react"
import Link from "next/link"

export const metadata = createMetadata({
  title: "How It Works",
  description: "Four simple steps: propose in plain language, discuss with the community, vote securely, and incorporate into the living constitution.",
  path: "/how-it-works",
})

const steps = [
  {
    step: "01",
    icon: FileText,
    title: "Signal",
    description: "Share what frustrates you in plain language — 280 characters, no expertise needed. Real citizen frustrations like 'Trials take too long' or 'Rent is unaffordable'. When 50 citizens support your signal, it becomes an Idea.",
    details: ["Plain language, no jargon", "280 characters max", "50 supports → becomes an Idea", "AI clusters similar signals"],
  },
  {
    step: "02",
    icon: MessageCircle,
    title: "Idea → Proposal",
    description: "AI structures your Idea into a problem statement with category and context. The community discusses and refines it. At 500 supports, AI generates a full 9-section policy package: problem statement, legal changes, budget estimate, KPIs, and more.",
    details: ["AI-powered policy translation", "9-section policy package", "Constitutional compatibility check", "Community collaboration"],
  },
  {
    step: "03",
    icon: Vote,
    title: "Vote",
    description: "At 5,000 supports, the proposal is formalized into actual legal text and enters the seasonal vote. Every citizen votes equally, anonymously, and verifiably — one person, one vote, always.",
    details: ["Verified anonymous voting", "1 person = 1 vote, always", "Publicly verifiable results", "Seasonal voting windows"],
  },
  {
    step: "04",
    icon: CheckCircle2,
    title: "Incorporate",
    description: "Approved proposals (>50% approval) become amendments to the living WikiConstitution. Full version history, diff view, and audit trail. The constitution evolves with the community.",
    details: ["3 Civic Seasons per year", "WikiConstitution with diff view", "Full amendment history", "Version-controlled legal text"],
  },
]

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-14">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Process</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            Four steps to shape
            <br />
            <span className="text-primary">the rules that govern you</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A collaborative space where citizens write, debate, and vote on the laws that shape their lives. Open, transparent, and equal for everyone.
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-8 mb-16">
          {steps.map((step) => (
            <Card key={step.step} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-16 bg-foreground flex items-center justify-center p-4 md:p-0">
                    <span className="font-mono text-2xl font-bold text-background">{step.step}</span>
                  </div>
                  <div className="flex-1 p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <step.icon className="h-6 w-6 text-foreground/60 icon-mono" />
                      <h3 className="font-heading text-xl font-bold">{step.title}</h3>
                    </div>
                    <p className="text-muted-foreground mb-4">{step.description}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {step.details.map((detail) => (
                        <div key={detail} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-3.5 w-3.5 text-brand-green flex-shrink-0" />
                          {detail}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Civic Seasons */}
        <div className="mb-16">
          <h2 className="font-heading text-2xl font-bold mb-4 text-center">Civic Seasons</h2>
          <p className="text-sm text-muted-foreground text-center mb-8 max-w-xl mx-auto">
            Governance happens in four-month cycles. Each season follows a structured progression from a shared problem to a written text that the group can vote on.
          </p>
          <div className="grid md:grid-cols-4 gap-px bg-border rounded-lg overflow-hidden">
            {[
              { phase: "Month 1", title: "Signal", desc: "Citizens share frustrations. AI clusters similar signals. Community surfaces the most pressing issues." },
              { phase: "Month 2", title: "Ideation", desc: "Top signals become structured Ideas. AI generates problem statements. Community discussion begins." },
              { phase: "Month 3", title: "Proposal", desc: "Ideas with enough support become full proposals. AI drafts policy packages. Expert review begins." },
              { phase: "Month 4", title: "Vote", desc: "The Omnibus seasonal vote. All qualified proposals are voted on independently. Results are binding." },
            ].map((item) => (
              <div key={item.phase} className="bg-card p-5 text-center">
                <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{item.phase}</div>
                <h3 className="font-heading font-bold text-base mb-1">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Section */}
        <div className="text-center mb-12">
          <h2 className="font-heading text-2xl font-bold mb-8">Why you can trust it</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: "Your vote is secret", desc: "Mathematical guarantees protect your anonymity. Not even the platform can see how you voted." },
              { icon: Eye, title: "Every vote is verifiable", desc: "You can independently confirm your vote was counted correctly. Full transparency, zero doubt." },
              { icon: Heart, title: "Built for the people", desc: "All code is public. The community can audit every decision. Nothing is hidden." },
            ].map((item) => (
              <Card key={item.title}>
                <CardContent className="p-6 text-center">
                  <item.icon className="h-8 w-8 text-foreground/60 mx-auto mb-3 icon-mono" />
                  <h3 className="font-heading font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center bg-foreground text-background rounded-lg p-10">
          <h2 className="font-heading text-2xl font-bold mb-3">Ready to participate?</h2>
          <p className="text-background/70 mb-6">Shape the rules that govern you. Your frustration could become law.</p>
          <div className="flex gap-4 justify-center">
            <Link href="/ai-lab">
              <Button className="bg-background text-foreground hover:bg-background/90 cursor-pointer">
                <Sparkles className="h-4 w-4 mr-2" /> Create a Proposal
              </Button>
            </Link>
            <Link href="/proposals">
              <Button variant="outline" className="cursor-pointer bg-transparent text-background border-background/30 hover:bg-background/10 dark:bg-transparent dark:border-background/30 dark:hover:bg-background/10">
                Browse Proposals <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
