import type { Metadata } from "next"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://democracyproject.org"
const SITE_NAME = "Democracy Project"
const DEFAULT_DESC = "Secure digital voting with full legal guarantees. The open-source platform for AI-powered legal drafting and blockchain-verified democracy."

export function createMetadata(overrides: {
  title?: string
  description?: string
  path?: string
  noIndex?: boolean
}): Metadata {
  const title = overrides.title
    ? `${overrides.title} | ${SITE_NAME}`
    : `${SITE_NAME} - Secure Digital Voting Platform`
  const description = overrides.description || DEFAULT_DESC
  const url = overrides.path ? `${BASE_URL}${overrides.path}` : BASE_URL

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: url,
      languages: {
        "es": `${BASE_URL}/es${overrides.path || ""}`,
        "ca": `${BASE_URL}/ca${overrides.path || ""}`,
        "en": url,
      },
    },
    robots: overrides.noIndex ? { index: false, follow: false } : undefined,
  }
}

export const structuredData = {
  organization: {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: BASE_URL,
    description: DEFAULT_DESC,
    sameAs: [],
  },
  faq: (items: Array<{ question: string; answer: string }>) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }),
}
