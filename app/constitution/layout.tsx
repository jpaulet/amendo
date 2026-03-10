import { createMetadata } from "@/lib/seo"

export const metadata = createMetadata({
  title: "The Living Constitution",
  description: "Explore the community-governed living constitution. Browse articles, view amendments, and track how citizen proposals shape the document over time.",
  path: "/constitution",
})

export default function ConstitutionLayout({ children }: { children: React.ReactNode }) {
  return children
}
