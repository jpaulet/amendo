import { createMetadata } from "@/lib/seo"

export const metadata = createMetadata({
  title: "Dashboard",
  description: "Track your participation, XP, achievements, and proposals. View your impact on the democratic process.",
  path: "/dashboard",
  noIndex: true,
})

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children
}
