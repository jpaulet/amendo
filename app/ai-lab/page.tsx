import { createMetadata } from "@/lib/seo"
import { AILawEditorPage } from "./ai-editor-page"

export const metadata = createMetadata({
  title: "AI Law Lab",
  description: "Transform your ideas into constitutional amendments using AI. Write in plain language, and our AI generates formal legal text adapted to your country's legal framework.",
  path: "/ai-lab",
})

export default function AILabPage() {
  return <AILawEditorPage />
}
