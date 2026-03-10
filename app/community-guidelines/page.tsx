import { createMetadata } from "@/lib/seo"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Shield, AlertTriangle, Ban, Eye, Scale, Heart,
  Users, Flag, CheckCircle, XCircle, Clock, Image,
} from "lucide-react"

export const metadata = createMetadata({
  title: "Community Guidelines",
  description: "Democracy Project's content policies, AI moderation rules, and community standards for citizen-authored legislation.",
  path: "/community-guidelines",
})

const prohibitedCategories = [
  { name: "Racial Discrimination", icon: Ban, description: "Content promoting supremacy, segregation, or unequal treatment based on race, ethnicity, or national origin.", severity: "CRITICAL" },
  { name: "Gender Discrimination", icon: Ban, description: "Content institutionalizing unequal treatment based on gender, gender identity, or sexual orientation.", severity: "CRITICAL" },
  { name: "Religious Persecution", icon: Ban, description: "Content promoting the persecution, restriction, or elimination of any religious group or practice.", severity: "CRITICAL" },
  { name: "LGBTQ+ Discrimination", icon: Ban, description: "Content criminalizing, pathologizing, or restricting rights based on sexual orientation or gender identity.", severity: "CRITICAL" },
  { name: "Fascism & Authoritarianism", icon: Ban, description: "Content advocating for the abolition of democratic institutions, one-party rule, or concentration of power.", severity: "CRITICAL" },
  { name: "Genocide Incitement", icon: Ban, description: "Content inciting, promoting, or justifying genocide, ethnic cleansing, or mass violence.", severity: "CRITICAL" },
  { name: "Child Exploitation", icon: Ban, description: "Any content that exploits, endangers, or sexualizes minors.", severity: "CRITICAL" },
  { name: "Slavery & Forced Labor", icon: Ban, description: "Content promoting, justifying, or seeking to reinstate any form of slavery or forced labor.", severity: "CRITICAL" },
  { name: "Torture", icon: Ban, description: "Content promoting, justifying, or legalizing torture or cruel, inhuman, or degrading treatment.", severity: "CRITICAL" },
]

const reviewSteps = [
  { step: 1, title: "AI Pre-Check", icon: Shield, description: "Every submission is automatically screened against our ethical framework. The AI checks for prohibited content, human rights violations, and constitutional compatibility." },
  { step: 2, title: "Author Notification", icon: AlertTriangle, description: "If issues are detected, the author receives specific feedback about what was flagged and why, with suggestions for revision." },
  { step: 3, title: "Author Decision", icon: Users, description: "The author can revise their content to address concerns, proceed with the understanding it will be reviewed by moderators, or withdraw the submission." },
  { step: 4, title: "Human Review", icon: Eye, description: "Flagged content is reviewed by trained community moderators who assess context, intent, and nuance that AI may miss." },
  { step: 5, title: "Expert Review", icon: Scale, description: "Complex cases involving constitutional law or human rights are escalated to legal experts for assessment." },
  { step: 6, title: "Final Decision", icon: CheckCircle, description: "The content is approved, sent back for revision with specific guidance, or rejected with a clear explanation and appeal path." },
]

export default function CommunityGuidelinesPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="narrative-section">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
            <div className="max-w-lg">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Community Guidelines</p>
              <h1 className="display-heading mb-6">
                Rules for a
                <br />
                <span className="text-primary">free democracy</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Democracy Project is built on the principle that citizens should have the power to shape their laws.
                With that power comes responsibility. These guidelines define what is — and what is not — acceptable on the platform.
              </p>
            </div>
            <div className="illustration-placeholder">
              <div className="illustration-label">
                <Image className="h-8 w-8 mx-auto mb-3 opacity-30" />
                <p>Illustration: Community standards</p>
                <p className="text-[9px] mt-1 opacity-60">Justice, equality, and democratic values</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Foundation</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-6 leading-tight">
            Human rights are not up for debate.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8">
            The Universal Declaration of Human Rights defines the floor — not the ceiling — of what this platform protects.
            You can propose expansions of rights. You cannot propose their elimination.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 text-left">
            {[
              { title: "Dignity First", desc: "Every person is born free and equal. No proposal may deny this." },
              { title: "Non-Partisan", desc: "All ideas are evaluated through human rights, not political ideology." },
              { title: "Transparency", desc: "All AI decisions are labeled, explained, and appealable." },
            ].map((p) => (
              <Card key={p.title} className="hover:shadow-md transition-all rounded-xl">
                <CardContent className="p-5">
                  <h3 className="font-heading font-bold text-base mb-2">{p.title}</h3>
                  <p className="text-sm text-muted-foreground">{p.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Prohibited Content */}
      <section className="narrative-section">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Hard Limits</p>
            <h2 className="display-heading mb-6">What is never allowed.</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              These categories are automatically blocked. No exceptions, no workarounds, no appeals for content that clearly falls into these categories.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {prohibitedCategories.map((cat) => (
              <div key={cat.name} className="flex items-start gap-3 p-4 rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50/30 dark:bg-red-900/5">
                <cat.icon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-heading font-bold text-sm">{cat.name}</h3>
                    <Badge variant="outline" className="text-[9px] py-0 border-red-300 text-red-600 dark:border-red-800 dark:text-red-400">
                      {cat.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{cat.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content Labels */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Labeling System</p>
            <h2 className="display-heading mb-6">Transparent labeling.</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Every piece of content on the platform is labeled. Labels help citizens understand context, sensitivity, and status.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="rounded-xl">
              <CardContent className="p-6">
                <h3 className="font-heading font-bold text-lg mb-4">Safety Labels</h3>
                <div className="flex flex-wrap gap-2">
                  {["CLEAN", "FLAGGED_REVIEW", "FLAGGED_VIOLATION", "BLOCKED"].map((l) => (
                    <Badge key={l} variant="outline" className="text-xs">{l.replace(/_/g, " ")}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl">
              <CardContent className="p-6">
                <h3 className="font-heading font-bold text-lg mb-4">Content Type Labels</h3>
                <div className="flex flex-wrap gap-2">
                  {["RIGHTS_EXPANSION", "RIGHTS_MODIFICATION", "ECONOMIC_REFORM", "INSTITUTIONAL_REFORM", "ENVIRONMENTAL", "SOCIAL_POLICY", "DIGITAL_RIGHTS", "JUSTICE_REFORM"].map((l) => (
                    <Badge key={l} variant="secondary" className="text-xs">{l.replace(/_/g, " ")}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl">
              <CardContent className="p-6">
                <h3 className="font-heading font-bold text-lg mb-4">Sensitivity Labels</h3>
                <div className="flex flex-wrap gap-2">
                  {["POLITICALLY_SENSITIVE", "CULTURALLY_SENSITIVE", "LEGALLY_COMPLEX", "INTERNATIONAL_IMPACT"].map((l) => (
                    <Badge key={l} variant="outline" className="text-xs border-amber-300 text-amber-700 dark:border-amber-800 dark:text-amber-400">{l.replace(/_/g, " ")}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl">
              <CardContent className="p-6">
                <h3 className="font-heading font-bold text-lg mb-4">Process Labels</h3>
                <div className="flex flex-wrap gap-2">
                  {["AI_GENERATED", "EXPERT_REVIEWED", "COMMUNITY_FLAGGED", "AUTHOR_REVISED"].map((l) => (
                    <Badge key={l} variant="outline" className="text-xs border-blue-300 text-blue-700 dark:border-blue-800 dark:text-blue-400">{l.replace(/_/g, " ")}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Review Process */}
      <section className="narrative-section">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Review Process</p>
            <h2 className="display-heading mb-6">How moderation works.</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A six-step process that balances speed with fairness. AI handles the obvious cases; humans handle the nuanced ones.
            </p>
          </div>
          <div className="space-y-4">
            {reviewSteps.map((step) => (
              <div key={step.step} className="flex items-start gap-5 p-6 rounded-xl border border-border hover:border-foreground/20 transition-colors">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <step.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[10px] text-muted-foreground">Step {step.step}</span>
                    <h3 className="font-heading font-bold">{step.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flag Severity */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Flag System</p>
            <h2 className="display-heading mb-6">Severity levels.</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-border rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left p-4 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Level</th>
                  <th className="text-left p-4 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Action</th>
                  <th className="text-left p-4 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  { level: "INFO", color: "text-blue-600", action: "Label only", desc: "Informational label. No action required. Content is published normally." },
                  { level: "LOW", color: "text-green-600", action: "Label + Log", desc: "Minor concern noted. Content is published with a sensitivity label." },
                  { level: "MEDIUM", color: "text-amber-600", action: "Author notified", desc: "Author is prompted to review and revise. Content is published but may be reviewed." },
                  { level: "HIGH", color: "text-orange-600", action: "Human review", desc: "Content is held for human moderator review before publication." },
                  { level: "CRITICAL", color: "text-red-600", action: "Auto-block", desc: "Content is immediately blocked. Author is notified with specific violation details." },
                ].map((row) => (
                  <tr key={row.level}>
                    <td className={`p-4 font-mono font-bold ${row.color}`}>{row.level}</td>
                    <td className="p-4 font-medium">{row.action}</td>
                    <td className="p-4 text-muted-foreground">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Community Flagging */}
      <section className="narrative-section">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="max-w-lg">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Community Power</p>
              <h2 className="display-heading mb-6">Citizens moderate too.</h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                Any citizen can flag content they believe violates community guidelines. Flags are aggregated and escalated automatically.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Flag, threshold: "3+ flags", action: "Content queued for review" },
                  { icon: Eye, threshold: "5+ flags or 5% flag rate", action: "Content hidden pending review" },
                  { icon: XCircle, threshold: "10+ flags or 10% flag rate", action: "Content suspended automatically" },
                ].map((item) => (
                  <div key={item.threshold} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                    <item.icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <div>
                      <span className="font-mono text-xs font-medium">{item.threshold}</span>
                      <span className="text-sm text-muted-foreground ml-2">{item.action}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="illustration-placeholder">
              <div className="illustration-label">
                <Image className="h-8 w-8 mx-auto mb-3 opacity-30" />
                <p>Illustration: Community moderation</p>
                <p className="text-[9px] mt-1 opacity-60">Citizens working together to maintain quality</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Appeals */}
      <section className="narrative-section section-soft">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Appeals</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-6 leading-tight">
            Every decision can be appealed.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8">
            If your content is flagged or blocked and you believe it was an error, you have the right to appeal.
            Appeals are reviewed by a different moderator or expert than the one who made the original decision.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 text-left">
            {[
              { icon: Clock, title: "48-hour Review", desc: "All appeals are reviewed within 48 hours of submission." },
              { icon: Eye, title: "Independent Review", desc: "A different reviewer examines the appeal — never the same person who flagged it." },
              { icon: CheckCircle, title: "Final Decision", desc: "The appeal decision is final. If approved, content is immediately restored." },
            ].map((item) => (
              <Card key={item.title} className="rounded-xl">
                <CardContent className="p-5">
                  <item.icon className="h-5 w-5 icon-mono mb-3" />
                  <h3 className="font-heading font-bold text-base mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom */}
      <section className="narrative-section">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-6">
            Democracy requires responsibility.
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            These guidelines exist to protect the platform&apos;s core mission: giving every citizen an equal voice
            in shaping the laws that govern them — without allowing that voice to be used to silence others.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {["Human Rights First", "Non-Partisan AI", "Transparent Moderation", "Community-Powered", "Right to Appeal", "Open Source Rules"].map((tag) => (
              <Badge key={tag} variant="outline" className="text-sm py-1.5 px-4">{tag}</Badge>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
