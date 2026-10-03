import { createMetadata } from "@/lib/seo"

export const metadata = createMetadata({
  title: "Administration",
  description: "Operate the platform: elections, census and identity verification.",
  path: "/admin",
  noIndex: true,
})

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
