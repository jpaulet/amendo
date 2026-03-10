import { createMetadata } from "@/lib/seo"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

export const metadata = createMetadata({
  title: "Manifesto",
  description: "Democracy Project is a political act, a collective intelligence tool, and a proposal to improve the world through citizen-driven governance.",
  path: "/manifesto",
})

export default function ManifestoPage() {
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-14">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Manifesto</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            A political act for
            <br />
            <span className="text-primary">collective intelligence</span>
          </h1>
        </div>

        <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
          {/* The Problem */}
          <section>
            <h2 className="font-heading text-2xl font-bold">The Problem</h2>
            <p className="text-muted-foreground leading-relaxed">
              Laws shape every aspect of our lives — from the rent we pay to the healthcare we receive,
              from the air we breathe to the data that is collected about us. Yet the vast majority of
              citizens have virtually no meaningful input into the creation of these rules.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Democracy, as practiced today, is a periodic event — a vote every few years for representatives
              who then operate with near-total autonomy. The gap between citizen frustration and legislative
              action is enormous. Most people feel it. Few have the tools to do anything about it.
            </p>
          </section>

          {/* The Vision */}
          <section>
            <h2 className="font-heading text-2xl font-bold">The Vision</h2>
            <p className="text-muted-foreground leading-relaxed">
              Democracy Project exists to close that gap. We are building a civic platform where any citizen
              can propose changes to the laws that govern them, in plain language, and have those proposals
              translated by AI into formal legal text, debated by the community, and voted on through
              verified, anonymous, one-person-one-vote elections.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              This is not a petition site. This is not a survey tool. This is infrastructure for
              participatory lawmaking — a system that takes citizen frustrations and transforms them,
              through collective intelligence, into actionable legislation.
            </p>
          </section>

          {/* The Deeper Vision */}
          <section className="bg-muted/30 rounded-lg p-8 not-prose">
            <div className="terminal-card">
              <div className="terminal-header">
                <div className="terminal-dot" style={{ background: "#ff5f57" }} />
                <div className="terminal-dot" style={{ background: "#febc2e" }} />
                <div className="terminal-dot" style={{ background: "#28c840" }} />
                <span className="text-[10px] font-mono text-white/30 ml-2">manifesto.txt</span>
              </div>
              <div className="terminal-body">
                <p className="highlight">&gt; Law should evolve like open-source software —</p>
                <p className="highlight">&gt; transparent, collaborative, versioned, auditable,</p>
                <p className="highlight">&gt; community-driven. Instead of being written</p>
                <p className="highlight">&gt; by a small political elite.</p>
              </div>
            </div>
          </section>

          {/* Why Now */}
          <section>
            <h2 className="font-heading text-2xl font-bold">Why Now</h2>
            <p className="text-muted-foreground leading-relaxed">
              Three technological shifts make this possible for the first time in history:
            </p>
            <ul className="text-sm text-muted-foreground space-y-3">
              <li>
                <strong>AI language models</strong> can now translate plain-language frustrations into
                structured policy proposals — complete with legal text, budget estimates, and constitutional
                compatibility analysis. The barrier of legal jargon is gone.
              </li>
              <li>
                <strong>Blockchain voting protocols</strong> provide end-to-end verifiable elections
                where every vote is anonymous, every result is publicly auditable, and no central
                authority can manipulate the outcome.
              </li>
              <li>
                <strong>Open-source collaboration models</strong> (GitHub, Wikipedia) have proven that
                large-scale, high-quality knowledge production can be community-driven, transparent,
                and self-governing.
              </li>
            </ul>
          </section>

          {/* The Analogy */}
          <section>
            <h2 className="font-heading text-2xl font-bold">The Analogy</h2>
            <p className="text-muted-foreground leading-relaxed">
              Every great open-source project began as a small, impractical-seeming project by a handful
              of committed people. Linux began as a Finnish student&apos;s hobby. Wikipedia began as a
              complement to a failed expert-only encyclopedia. GitHub began as a tool for a small
              community of hackers.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              They succeeded not because they had better funding than their competitors, but because
              they were right about a fundamental shift in how collaboration could work. Democracy
              Project is betting that the same shift — from closed, professional, centralized systems
              to open, distributed, community-maintained ones — is now happening in governance.
            </p>
          </section>

          {/* Brand Voice */}
          <section>
            <h2 className="font-heading text-2xl font-bold">How We Speak</h2>
            <div className="grid md:grid-cols-2 gap-4 not-prose">
              {[
                { we: "Participate", not: "Buy, Subscribe, Sign up" },
                { we: "Citizen", not: "User" },
                { we: "The community decided", not: "The algorithm decided" },
                { we: "Propose", not: "Submit a complaint" },
              ].map((item) => (
                <div key={item.we} className="p-4 rounded-lg border border-border">
                  <div className="text-sm font-medium mb-1">We say &ldquo;{item.we}&rdquo;</div>
                  <div className="text-xs text-muted-foreground">Never &ldquo;{item.not}&rdquo;</div>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground leading-relaxed mt-4">
              We are confident, not arrogant. Technical, but accessible. Professional, not corporate.
              We lead with benefit, follow with mechanism. Outcome first, technology second.
            </p>
          </section>

          {/* Call to Action */}
          <section className="text-center not-prose pt-4">
            <p className="text-lg text-muted-foreground mb-6">
              We are building the infrastructure for participatory lawmaking. The tools, the norms,
              the precedents, and the community that will make it as natural as contributing to an
              open-source project.
            </p>
            <p className="font-heading text-2xl font-bold mb-8">
              That is the Democracy Project. Join us.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/sign-up">
                <Button size="lg" className="cursor-pointer">
                  Participate <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link href="/roadmap">
                <Button size="lg" variant="outline" className="cursor-pointer">
                  View Roadmap
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
