"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, Search, Clock, CheckCircle2, GitBranch, ChevronDown, ChevronRight } from "lucide-react"

const constitutionArticles = [
  {
    id: "title-1",
    title: "Title I - Fundamental Rights and Freedoms",
    articles: [
      {
        number: "Art. 1",
        title: "Right to Dignity",
        text: "All persons are born free and equal in dignity and rights. No person shall be subjected to discrimination based on race, gender, religion, political opinion, or any other condition.",
        status: "original",
        amendments: 0,
      },
      {
        number: "Art. 2",
        title: "Right to Life and Security",
        text: "Every person has the right to life, liberty, and security of person. No one shall be subjected to arbitrary detention or deprivation of liberty.",
        status: "amended",
        amendments: 2,
        lastAmended: "Season 2, 2025",
      },
      {
        number: "Art. 3",
        title: "Digital Rights and Privacy",
        text: "Every citizen has the right to digital privacy, data protection, and freedom of expression in digital spaces. The government shall not conduct mass surveillance without judicial oversight.",
        status: "incorporated",
        amendments: 1,
        lastAmended: "Season 1, 2026",
      },
    ],
  },
  {
    id: "title-2",
    title: "Title II - Economic and Social Rights",
    articles: [
      {
        number: "Art. 10",
        title: "Right to Work",
        text: "All citizens have the right to work under fair conditions, with adequate remuneration ensuring a dignified existence for themselves and their families.",
        status: "original",
        amendments: 0,
      },
      {
        number: "Art. 11",
        title: "Right to Education",
        text: "Education is a fundamental right. The state shall guarantee free, quality public education at all levels, including digital literacy and civic education.",
        status: "amended",
        amendments: 1,
        lastAmended: "Season 3, 2025",
      },
    ],
  },
  {
    id: "title-3",
    title: "Title III - Environmental Rights",
    articles: [
      {
        number: "Art. 20",
        title: "Right to a Healthy Environment",
        text: "Every person has the right to live in a clean, healthy, and sustainable environment. The state has a constitutional duty to protect the environment for present and future generations.",
        status: "incorporated",
        amendments: 1,
        lastAmended: "Season 1, 2026",
      },
    ],
  },
]

export default function ConstitutionPage() {
  const [expandedTitles, setExpandedTitles] = useState<string[]>(["title-1"])
  const [searchQuery, setSearchQuery] = useState("")

  const toggleTitle = (id: string) => {
    setExpandedTitles((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    )
  }

  const statusColors: Record<string, string> = {
    original: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    amended: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    incorporated: "bg-brand-green/10 text-green-700 dark:text-green-300",
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-none bg-foreground flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-background" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">WikiConstitution</p>
              <h1 className="font-heading text-3xl md:text-4xl font-bold">The Living Constitution</h1>
              <p className="text-muted-foreground">A versioned, community-maintained legal document with full diff history</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-6 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="h-4 w-4 icon-mono" /> 3 Titles, 8 Articles
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <GitBranch className="h-4 w-4 icon-mono" /> 5 Amendments
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4 icon-mono" /> Last updated: Season 1, 2026
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Articles */}
        <div className="space-y-4">
          {constitutionArticles.map((title) => (
            <Card key={title.id}>
              <button
                onClick={() => toggleTitle(title.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg cursor-pointer"
              >
                <h2 className="font-heading font-semibold text-lg text-left">{title.title}</h2>
                {expandedTitles.includes(title.id) ? (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                )}
              </button>

              {expandedTitles.includes(title.id) && (
                <CardContent className="pt-0 space-y-4">
                  {title.articles
                    .filter((a) => !searchQuery || a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.text.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((article) => (
                    <div key={article.number} className="p-4 bg-muted/30 rounded-lg border border-border/50">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs font-mono">{article.number}</Badge>
                          <h3 className="font-heading font-semibold">{article.title}</h3>
                        </div>
                        <Badge className={`text-xs ${statusColors[article.status]}`}>
                          {article.status === "incorporated" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                          {article.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{article.text}</p>
                      {article.amendments > 0 && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                          <GitBranch className="h-3 w-3" />
                          {article.amendments} amendment{article.amendments > 1 ? "s" : ""} &bull; Last: {article.lastAmended}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
