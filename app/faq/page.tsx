"use client"

import { Badge } from "@/components/ui/badge"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    q: "What is Amendo?",
    a: "Amendo is a civic platform — GitHub for Laws, Wikipedia for Democracy. Citizens share frustrations (Signals), AI structures them into policy proposals, the community debates and refines them, and everyone votes equally. Think of it as open-source lawmaking: transparent, collaborative, versioned, and community-driven.",
  },
  {
    q: "How does voting work?",
    a: "When you vote, your ballot is anonymous, secure, and verifiable. You can independently confirm your vote was counted correctly, but no one -- not even the platform -- can see how you voted. Every vote has equal weight: 1 person = 1 vote, always.",
  },
  {
    q: "Is my vote really anonymous?",
    a: "Yes. Your anonymity is protected by mathematical guarantees, not just policy. It's technically impossible for anyone -- including us -- to see how you voted. This is a core principle we will never compromise.",
  },
  {
    q: "What is a Signal?",
    a: "A Signal is a plain-language frustration posted by a citizen — the raw input of the governance pipeline. No expertise or structure required, just 280 characters. When a Signal reaches 50 supports, AI structures it into an Idea. At 500 supports, it becomes a full Proposal with budget, legal changes, and KPIs. At 5,000 supports, it becomes a Legislative Package ready for seasonal vote.",
  },
  {
    q: "How does AI help with policy translation?",
    a: "You write your frustration in plain everyday language. Our AI Policy Engine (AI Law Lab) transforms it into a structured 9-section policy package: problem statement, proposed legal changes, budget estimate, affected population, KPIs, constitutional compatibility analysis, and more. Adapted to 10 countries' legal frameworks.",
  },
  {
    q: "What are verification tiers?",
    a: "We use tiered verification to balance accessibility with integrity. Member (email verified), Citizen (2FA verified), Verified Citizen (government eID), and Expert (professional credential). Higher verification unlocks more capabilities (like voting on legislation or submitting proposals), but vote weight is always equal: 1 person = 1 vote. This is non-negotiable.",
  },
  {
    q: "What are Civic Seasons?",
    a: "Governance happens in four-month cycles called Civic Seasons. Month 1: Signal collection — citizens share frustrations. Month 2: Ideation — top signals become structured Ideas. Month 3: Proposal development — Ideas with enough support become full policy packages. Month 4: Seasonal Vote — all qualified Legislative Packages are voted on independently via verified anonymous ballot. Approved proposals (>50% approval) become amendments to the WikiConstitution.",
  },
  {
    q: "Is the platform transparent?",
    a: "Yes, completely. All code is publicly available and can be audited by anyone. We believe that if citizens can't see how the system works, they can't trust it. Full transparency is a core value.",
  },
  {
    q: "How can organizations use the platform?",
    a: "Organizations (professional colleges, associations, unions, cooperatives) can use the platform for their own secure digital voting needs. Contact us to learn more.",
  },
  {
    q: "What makes this different from Decidim, Change.org, or Aragon?",
    a: "Amendo puts several open pieces in one place: reading a rule with an AI that cites the exact article, drafting changes as visible diffs, discussing them, and closing the decision with an optional verifiable vote (1 person = 1 vote). Tools like Decidim, Consul or Polis do parts of this very well, and we want to work with them, not replace them.",
  },
  {
    q: "Can proposals become real law?",
    a: "Amendo does not change laws by itself, and it does not campaign for or against any law, party or candidate. Groups use it to understand and draft the rules they govern themselves, like association statutes or school rules, and anyone can use it to read and compare public law. The final decision always stays with the people or institutions that have the authority to make it. Votes on Amendo are community decision-making processes, not official elections.",
  },
  {
    q: "Is the code open source?",
    a: "Yes. The entire platform is released under the GNU Affero General Public License v3.0 (AGPL-3.0). All citizen content — signals, proposals, amendments, comments — is published under Creative Commons Attribution 4.0 (CC BY 4.0). Civic knowledge remains in the commons.",
  },
]

export default function FAQPage() {
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-14">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Support</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-muted-foreground">
            Everything you need to know about Amendo.
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border rounded-lg px-4">
              <AccordionTrigger className="text-left font-heading font-semibold hover:no-underline">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  )
}
