import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { categories } from "@/lib/categories"
import { ArrowRight } from "lucide-react"

export default function CategoriesPage() {
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="mb-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">Explorar por tema</p>
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">Categorías</h1>
          <p className="text-muted-foreground">Explora propuestas en 10 áreas clave de gobernanza y vida cívica.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/category/${cat.id}`}>
              <Card className="group hover:shadow-lg hover:border-primary/30 transition-all duration-200 cursor-pointer h-full">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="text-4xl grayscale group-hover:grayscale-0 transition-all duration-300">{cat.emoji}</div>
                  <div className="flex-1">
                    <h3 className="font-heading font-semibold text-lg mb-1 group-hover:text-primary transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">{cat.description}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">{cat.proposals} propuestas</Badge>
                      {cat.trending && <Badge className="bg-orange-500 text-white text-xs">Tendencia</Badge>}
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors mt-1" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
