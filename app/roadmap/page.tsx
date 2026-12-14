import { createMetadata } from "@/lib/seo"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Circle, Clock } from "lucide-react"

export const metadata = createMetadata({
  title: "Roadmap",
  description: "Three phases to scale: Foundation, Engine, and Scale. From first signal to global governance infrastructure.",
  path: "/roadmap",
})

const phases = [
  {
    id: "foundation",
    phase: "Phase 1",
    title: "Foundation",
    subtitle: "Make It Work",
    timeline: "Months 1–2",
    status: "active" as const,
    tracks: [
      {
        name: "Engineering",
        items: [
          "Next.js 14 + PostgreSQL + Prisma schema",
          "Auth with email + 2FA verification tiers",
          "Signal and Idea CRUD with Reddit-style feed",
          "Basic proposal creation + upvote/downvote",
          "Threaded comments",
          "User profiles with XP and level display",
          "CI/CD pipeline + error tracking (Sentry)",
        ],
      },
      {
        name: "Design",
        items: [
          "Logo and brand assets finalized",
          "Civitas theme (light + dark)",
          "Core component library",
          "Mobile-responsive layout",
        ],
      },
      {
        name: "Movement",
        items: [
          "Landing page live with email waitlist",
          "GitHub repository public from day one",
          "First blog posts (vision, how it works, d/acc)",
        ],
      },
    ],
  },
  {
    id: "engine",
    phase: "Phase 2",
    title: "Engine",
    subtitle: "Make It Smart",
    timeline: "Months 3–6",
    status: "upcoming" as const,
    tracks: [
      {
        name: "Engineering",
        items: [
          "Full AI Policy Engine (Claude API) — translation, clustering, legal text, compatibility",
          "Vocdoni SDK — verified anonymous voting",
          "Full seasonal cycle logic with automatic stage progression",
          "Gamification system (XP, levels, 15+ achievements, leaderboard)",
          "WikiConstitution explorer with diff view",
          "Real-time notifications (SSE)",
          "Full-text search",
          "Government eID verification",
          "Admin moderation dashboard",
        ],
      },
      {
        name: "Sustainability",
        items: [
          "Open licences for code (AGPL-3.0) and content",
          "Applications to public-interest technology funders",
          "First pilot groups working on their own rules",
        ],
      },
      {
        name: "Movement",
        items: [
          "First seasonal cycle test with 500 beta citizens",
          "Discord/Matrix community launched",
          "First civic hackathon organized",
        ],
      },
    ],
  },
  {
    id: "scale",
    phase: "Phase 3",
    title: "Scale",
    subtitle: "Make It Matter",
    timeline: "Months 7–12",
    status: "upcoming" as const,
    tracks: [
      {
        name: "Engineering",
        items: [
          "Prediction markets for proposal outcomes",
          "Liquid delegation by policy category",
          "Cross-country AI (10 legal frameworks)",
          "Amendment suggestion system (GitHub PR-style)",
          "Full i18n (es, ca, en, fr, pt, de)",
          "PWA + external security audit",
          "API documentation + GDPR data export",
          "WCAG 2.1 AA accessibility audit",
        ],
      },
      {
        name: "Movement",
        items: [
          "Product Hunt launch (target: Top 5)",
          "Press coverage campaign",
          "First public seasonal vote",
          "10,000 citizens registered",
          "1,000 proposals submitted",
          "50,000 votes cast",
          "Conference speaking (3 events)",
        ],
      },
    ],
  },
]

const milestones = [
  { month: "M1", milestone: "DB + Auth + Signals live", criterion: "Citizens can register and post signals" },
  { month: "M2", milestone: "Full feed + comments deployed", criterion: "Reddit-style browsing and discussion" },
  { month: "M3", milestone: "AI Policy Engine live", criterion: "Plain text → structured proposal in seconds" },
  { month: "M4", milestone: "Vocdoni voting integrated", criterion: "First verified vote cast" },
  { month: "M5", milestone: "Gamification + seasons running", criterion: "XP, levels, seasonal cycle active" },
  { month: "M6", milestone: "First beta season completed", criterion: "500 citizens, 100 proposals, 5,000 votes" },
  { month: "M7", milestone: "Constitution explorer live", criterion: "Amendments viewable with full diff history" },
  { month: "M8", milestone: "Partner program active", criterion: "3 partners onboarded" },
  { month: "M9", milestone: "Product Hunt launch", criterion: "Top 5, 5,000 citizens" },
  { month: "M10", milestone: "Prediction markets beta", criterion: "Citizens can stake on proposal outcomes" },
  { month: "M11", milestone: "Security audit complete", criterion: "Zero critical vulnerabilities certified" },
  { month: "M12", milestone: "Year 1 targets achieved", criterion: "10K citizens, 95K EUR, 50K votes" },
]

export default function RoadmapPage() {
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-14">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Roadmap</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            Three phases to
            <br />
            <span className="text-primary">scale</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From first signal to global governance infrastructure. Open development, transparent milestones, community-driven priorities.
          </p>
        </div>

        {/* Phases */}
        <div className="space-y-8 mb-16">
          {phases.map((phase) => (
            <Card key={phase.id} className={phase.status === "active" ? "border-primary/30" : ""}>
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row">
                  <div className={`md:w-48 p-6 ${phase.status === "active" ? "bg-foreground text-background" : "bg-muted/50"}`}>
                    <div className="font-mono text-[10px] uppercase tracking-wider opacity-60 mb-1">{phase.phase}</div>
                    <h2 className="font-heading text-xl font-bold mb-1">{phase.title}</h2>
                    <p className={`text-sm ${phase.status === "active" ? "text-background/70" : "text-muted-foreground"}`}>{phase.subtitle}</p>
                    <div className="mt-3">
                      <Badge variant={phase.status === "active" ? "secondary" : "outline"} className="text-[10px]">
                        {phase.timeline}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex-1 p-6 space-y-4">
                    {phase.tracks.map((track) => (
                      <div key={track.name}>
                        <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-2">{track.name}</h3>
                        <div className="space-y-1.5">
                          {track.items.map((item) => (
                            <div key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                              {phase.status === "active" ? (
                                <Clock className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-primary" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                              )}
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Milestone Calendar */}
        <div className="mb-12">
          <h2 className="font-heading text-2xl font-bold mb-8 text-center">Milestone Calendar</h2>
          <div className="grid md:grid-cols-2 gap-3">
            {milestones.map((m) => (
              <div key={m.month} className="flex items-start gap-3 p-3 rounded-lg border border-border hover:border-foreground/20 transition-colors">
                <div className="w-10 h-10 rounded bg-muted flex items-center justify-center flex-shrink-0">
                  <span className="font-mono text-xs font-bold">{m.month}</span>
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-sm">{m.milestone}</h3>
                  <p className="text-xs text-muted-foreground">{m.criterion}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Long Vision */}
        <div>
          <h2 className="font-heading text-2xl font-bold mb-8 text-center">The Long Vision</h2>
          <div className="space-y-3">
            {[
              { horizon: "Year 1", stage: "Build & Prove", vision: "First community of 10,000 citizens. 3 seasonal sessions. 10 amendments incorporated." },
              { horizon: "Year 2", stage: "Municipal Scale", vision: "Municipal governance pilots. First city adopts platform for participatory budgeting. 50,000 citizens." },
              { horizon: "Year 3", stage: "Shared Corpus", vision: "Open legal corpora and tools reused by groups in several countries, with public accuracy tests for legal AI." },
              { horizon: "Year 5", stage: "Neutral Home", vision: "Amendo stewarded by an independent non-profit, with pilot communities and contributors on its board." },
              { horizon: "Year 10", stage: "Global Commons", vision: "A global collaborative governance layer. The Wikipedia of law. Open protocol adopted worldwide." },
            ].map((item) => (
              <div key={item.horizon} className="flex items-start gap-4 p-4 rounded-lg border border-border">
                <div className="w-16 text-center flex-shrink-0">
                  <div className="font-mono text-xs font-bold">{item.horizon}</div>
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-sm mb-0.5">{item.stage}</h3>
                  <p className="text-xs text-muted-foreground">{item.vision}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
