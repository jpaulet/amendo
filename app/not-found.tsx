import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Shield, ArrowLeft, Home } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-6">
          <Shield className="h-8 w-8 text-primary" />
        </div>
        <h1 className="font-heading text-6xl font-extrabold mb-4 text-primary">
          404
        </h1>
        <h2 className="font-heading text-xl font-semibold mb-3">Page Not Found</h2>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          This page doesn&apos;t exist yet. Maybe it should be proposed as a constitutional amendment?
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button variant="outline" className="gap-2">
              <Home className="h-4 w-4" />
              Go Home
            </Button>
          </Link>
          <Link href="/proposals">
            <Button className="gap-2 bg-foreground text-background hover:bg-foreground/90">
              <ArrowLeft className="h-4 w-4" />
              Browse Proposals
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
