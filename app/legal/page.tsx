import { createMetadata } from "@/lib/seo"
import { Badge } from "@/components/ui/badge"

export const metadata = createMetadata({
  title: "Legal",
  description: "Privacy policy, terms of service, and cookie policy for Democracy Project.",
  path: "/legal",
})

export default function LegalPage() {
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-10">
          <Badge variant="outline" className="mb-4">Legal</Badge>
          <h1 className="font-heading text-4xl font-bold mb-4">Legal Information</h1>
        </div>

        <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="font-heading text-2xl font-bold">Privacy Policy — GDPR Compliance</h2>
            <p className="text-muted-foreground">
              Democracy Project is designed for full GDPR compliance from the ground up, not retrofitted.
              We use advanced cryptographic methods to ensure vote anonymity.
            </p>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>Explicit, granular consent management at registration.</li>
              <li>Data minimization — we collect only what is necessary for each level of participation.</li>
              <li>Full data portability — you can export all your data at any time.</li>
              <li>Right to erasure — you can delete your account and have data removed within 72 hours.</li>
              <li>Pseudonymization of vote data — votes are recorded against a cryptographic commitment, not a personal identifier.</li>
              <li>We use privacy-first analytics (PostHog/Plausible), not Google Analytics.</li>
              <li>We do not sell or share personal data with third parties.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-2xl font-bold">Terms of Service</h2>
            <p className="text-muted-foreground">
              By using Democracy Project, you agree to participate constructively in democratic discourse.
              The platform is provided for civic engagement and community decision-making purposes.
            </p>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>Citizens must be at least 16 years old to create an account.</li>
              <li>Proposals must be constructive and follow community guidelines.</li>
              <li>One account per person. Duplicate accounts will be removed.</li>
              <li>The living constitution is a community document; the legal standing of outcomes in any given jurisdiction is determined by the laws of that jurisdiction.</li>
              <li>AI-assisted content moderation detects illegal content, with community flagging and a transparent appeals process.</li>
              <li>We reserve the right to moderate content that violates community standards.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-2xl font-bold">Electoral Law Disclaimer</h2>
            <p className="text-muted-foreground">
              Democracy Project&apos;s platform votes are community decision-making processes that derive their
              legitimacy from the voluntary agreement of participants, analogous to the internal governance of
              cooperatives or professional associations. They are not legally binding elections in the sense of
              national electoral law. For institutional B2B clients, the voting infrastructure can be configured
              to produce legally defensible results under applicable administrative law.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl font-bold">Intellectual Property</h2>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li><strong>Platform code:</strong> Released under the GNU Affero General Public License v3.0 (AGPL-3.0) — a copyleft license ensuring any derivative work must also be open-source.</li>
              <li><strong>Citizen content:</strong> Signals, proposals, amendments, and comments are published under Creative Commons Attribution 4.0 International (CC BY 4.0), ensuring civic knowledge remains in the commons.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-2xl font-bold">Cookie Policy</h2>
            <p className="text-muted-foreground">
              We use essential cookies only. No tracking cookies, no advertising cookies.
              Session cookies are used for authentication and theme preferences.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
