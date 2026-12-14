import { createMetadata } from "@/lib/seo"

export const metadata = createMetadata({
  title: "Constitución",
  description: "El texto vigente de la Constitución, artículo por artículo, con las enmiendas propuestas por la ciudadanía y el historial de cada cambio.",
  path: "/constitution",
})

export default function ConstitutionLayout({ children }: { children: React.ReactNode }) {
  return children
}
