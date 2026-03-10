import { createMetadata } from "@/lib/seo"

export const metadata = createMetadata({
  title: "Proposals",
  description: "Browse, vote, and discuss constitutional amendments from citizens worldwide. Filter by category, sort by trending, newest, or most voted.",
  path: "/proposals",
})

export default function ProposalsLayout({ children }: { children: React.ReactNode }) {
  return children
}
