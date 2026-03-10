"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useI18n } from "@/lib/i18n/provider"
import { useAuth } from "@/components/auth-provider"
import { useAuthGate } from "@/components/auth-gate"
import { categories } from "@/lib/categories"
import {
  ArrowLeft, Sparkles, FileText, Globe, ChevronRight,
  Loader2, CheckCircle2, AlertCircle,
} from "lucide-react"

const countries = [
  { code: "ES", name: "Spain", flag: "\ud83c\uddea\ud83c\uddf8" },
  { code: "FR", name: "France", flag: "\ud83c\uddeb\ud83c\uddf7" },
  { code: "DE", name: "Germany", flag: "\ud83c\udde9\ud83c\uddea" },
  { code: "IT", name: "Italy", flag: "\ud83c\uddee\ud83c\uddf9" },
  { code: "PT", name: "Portugal", flag: "\ud83c\uddf5\ud83c\uddf9" },
  { code: "US", name: "United States", flag: "\ud83c\uddfa\ud83c\uddf8" },
  { code: "UK", name: "United Kingdom", flag: "\ud83c\uddec\ud83c\udde7" },
  { code: "MX", name: "Mexico", flag: "\ud83c\uddf2\ud83c\uddfd" },
  { code: "AR", name: "Argentina", flag: "\ud83c\udde6\ud83c\uddf7" },
  { code: "CO", name: "Colombia", flag: "\ud83c\udde8\ud83c\uddf4" },
]

type Step = "write" | "generate" | "review"

export default function NewProposalPage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { requireAuth, AuthDialog } = useAuthGate()
  const router = useRouter()
  const [step, setStep] = useState<Step>("write")
  const [title, setTitle] = useState("")
  const [idea, setIdea] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [selectedCountry, setSelectedCountry] = useState("ES")
  const [generating, setGenerating] = useState(false)
  const [legalText, setLegalText] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleGenerate = async () => {
    if (!requireAuth("proposal")) return
    if (!idea.trim() || !title.trim()) return
    setGenerating(true)
    setStep("generate")

    // Mock AI generation
    await new Promise((resolve) => setTimeout(resolve, 2500))

    const country = countries.find((c) => c.code === selectedCountry)
    setLegalText(
      `ARTICLE 1. ${title}\n\nSECTION 1. ${idea}\n\nSECTION 2. The legislative body of ${country?.name || "the State"} shall, within a period not exceeding two years from the ratification of this amendment, enact the necessary legislation to implement and enforce the provisions set forth in Section 1.\n\nSECTION 3. This amendment shall take effect immediately upon ratification by the required majority as established by the constitutional framework of ${country?.name || "the State"}.\n\nSECTION 4. No provision of this amendment shall be construed to diminish or limit existing rights and protections afforded to citizens under the current constitutional order.`
    )
    setGenerating(false)
    setStep("review")
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: idea,
          category: selectedCategory || "governance",
          country: selectedCountry,
          legalText,
        }),
      })
      if (res.ok) {
        router.push("/proposals")
      }
    } catch {
      // Fallback navigation
      router.push("/proposals")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen py-8">
      <AuthDialog />
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/proposals" className="hover:text-primary flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> {t("common.proposals")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>New Proposal</span>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-3 mb-10">
          {[
            { id: "write", label: "Write", num: 1 },
            { id: "generate", label: "Generate", num: 2 },
            { id: "review", label: "Review & Submit", num: 3 },
          ].map((s, i) => (
            <div key={s.id} className="flex items-center gap-3 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                step === s.id
                  ? "bg-foreground text-background"
                  : (["write", "generate", "review"].indexOf(step) > i)
                    ? "bg-brand-green text-white"
                    : "bg-muted text-muted-foreground"
              }`}>
                {["write", "generate", "review"].indexOf(step) > i ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : s.num}
              </div>
              <span className="text-sm font-medium hidden sm:block">{s.label}</span>
              {i < 2 && <div className="flex-1 h-px bg-border" />}
            </div>
          ))}
        </div>

        {/* Step 1: Write */}
        {step === "write" && (
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-2xl flex items-center gap-2">
                <FileText className="h-6 w-6 text-primary" />
                Write Your Proposal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Proposal Title</Label>
                <Input
                  id="title"
                  placeholder="e.g. Universal Basic Income Amendment"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                />
                <p className="text-xs text-muted-foreground text-right">{title.length}/120</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="idea">Your Idea (plain language)</Label>
                <textarea
                  id="idea"
                  placeholder="Describe your proposal in plain language. Our AI will transform it into proper legal text..."
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  className="w-full p-3 bg-background border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring min-h-[140px]"
                  maxLength={1000}
                />
                <p className="text-xs text-muted-foreground text-right">{idea.length}/1000</p>
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Badge
                      key={cat.id}
                      variant={selectedCategory === cat.id ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setSelectedCategory(selectedCategory === cat.id ? "" : cat.id)}
                    >
                      {cat.emoji} {cat.name}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Country</Label>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <select
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="flex-1 p-2.5 bg-background border border-input rounded-lg text-sm"
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleGenerate}
                  disabled={!title.trim() || !idea.trim()}
                  className="bg-foreground text-background hover:bg-foreground/90"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {t("ai.generate")}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Generating */}
        {step === "generate" && generating && (
          <Card>
            <CardContent className="py-16 text-center">
              <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto mb-4" />
              <h3 className="font-heading text-xl font-semibold mb-2">{t("ai.generating")}</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Transforming your idea into constitutional legal text adapted to {countries.find((c) => c.code === selectedCountry)?.name}&apos;s legal framework...
              </p>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Review */}
        {step === "review" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-2xl flex items-center gap-2">
                  <CheckCircle2 className="h-6 w-6 text-brand-green" />
                  Review Your Proposal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-heading font-semibold text-lg mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground">{idea}</p>
                  <div className="flex gap-2 mt-3">
                    {selectedCategory && (
                      <Badge variant="secondary">{categories.find((c) => c.id === selectedCategory)?.emoji} {categories.find((c) => c.id === selectedCategory)?.name}</Badge>
                    )}
                    <Badge variant="outline">{countries.find((c) => c.code === selectedCountry)?.flag} {countries.find((c) => c.code === selectedCountry)?.name}</Badge>
                  </div>
                </div>

                <div>
                  <Label className="mb-3 block">Generated Legal Text</Label>
                  <div className="bg-muted/50 p-6 rounded-lg font-mono text-sm whitespace-pre-line border-l-4 border-primary leading-relaxed">
                    {legalText}
                  </div>
                </div>

                <div className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800/30">
                  <AlertCircle className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-orange-700 dark:text-orange-300">
                    This is AI-generated legal text for discussion purposes. It will be reviewed and improved by the community before any formal adoption.
                  </p>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <Button variant="outline" onClick={() => setStep("write")}>
                    Edit Proposal
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="bg-foreground text-background hover:bg-foreground/90"
                  >
                    {submitting ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting...</>
                    ) : (
                      <>{t("ai.submitVote")}</>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
