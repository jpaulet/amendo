import { createMetadata } from "@/lib/seo"

export const metadata = createMetadata({
  title: "Categories",
  description: "Explore constitutional amendment proposals across 10 key areas: civil rights, economics, digital privacy, environment, healthcare, education, governance, justice, labor, and immigration.",
  path: "/categories",
})

export default function CategoriesLayout({ children }: { children: React.ReactNode }) {
  return children
}
