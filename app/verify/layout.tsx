import { createMetadata } from "@/lib/seo"

export const metadata = createMetadata({
  title: "Verify your identity",
  description: "Verify your identity to take part in binding constitutional votes.",
  path: "/verify",
  noIndex: true,
})

export default function VerifyLayout({ children }: { children: React.ReactNode }) {
  return children
}
