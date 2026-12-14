"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { BookOpen, ExternalLink, GitPullRequest, History, Loader2, Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useI18n } from "@/lib/i18n/provider"
import { articleInEnglish, CONSTITUTION_TITLE_EN } from "@/lib/laws/es/constitucion.en"

interface ArticleRow {
  id: string
  number: string
  title: string
  titleGroup: string
  text: string
  version: number
  openAmendments: number
}

interface LawResponse {
  lawTitle: string | null
  boeUrl: string | null
  articles: ArticleRow[]
}

export default function ConstitutionPage() {
  const [data, setData] = useState<LawResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [onlyOpen, setOnlyOpen] = useState(false)
  const { locale, tx } = useI18n()
  const en = locale === "en"

  useEffect(() => {
    fetch("/api/law/articles?lawId=CE")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Error ${r.status}`))))
      .then(setData)
      .catch((e: Error) => setError(e.message))
  }, [])

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    // In English, show the reference translation of unamended articles; an
    // amended article keeps its (official) Spanish text, flagged in the UI.
    const localized = (data?.articles ?? []).map((a) => {
      const t = en ? articleInEnglish(a.number, a.version) : null
      return t ? { ...a, ...t, translated: true } : { ...a, translated: false }
    })
    const rows = localized.filter((a) =>
      (!onlyOpen || a.openAmendments > 0) &&
      (!q || `${a.number} ${a.title} ${a.text}`.toLowerCase().includes(q)),
    )
    const map = new Map<string, typeof rows>()
    for (const a of rows) map.set(a.titleGroup, [...(map.get(a.titleGroup) ?? []), a])
    return [...map.entries()]
  }, [data, query, onlyOpen, en])

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        <header className="mb-10">
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-3">{tx("Ley vigente", "Law in force")}</p>
          <h1 className="display-heading !text-[clamp(2rem,4vw,3rem)] mb-4">{en ? CONSTITUTION_TITLE_EN : data?.lawTitle ?? "Constitución Española"}</h1>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            {tx("El texto vigente, artículo por artículo. Cualquiera puede proponer una enmienda: se debate, se vota y, si se aprueba, queda como una nueva versión con su historial.", "The text in force, article by article. Anyone can propose an amendment: it is debated and voted on and, if approved, becomes a new version with its full history.")}
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link href="/amendments">
              <Button variant="outline" className="cursor-pointer">
                <GitPullRequest className="h-4 w-4" /> {tx("Ver enmiendas", "View amendments")}
              </Button>
            </Link>
            {data?.boeUrl && (
              <a href={data.boeUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" className="cursor-pointer">
                  {tx("Texto consolidado en el BOE", "Official consolidated text (BOE)")} <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            )}
          </div>
        </header>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx("Buscar artículo, título o texto…", "Search article, title or text…")}
              className="pl-9"
              aria-label={tx("Buscar en la Constitución", "Search the Constitution")}
            />
          </div>
          <Button
            variant={onlyOpen ? "default" : "outline"}
            onClick={() => setOnlyOpen((v) => !v)}
            className="cursor-pointer"
            aria-pressed={onlyOpen}
          >
            <GitPullRequest className="h-4 w-4" /> {tx("Con enmiendas abiertas", "With open amendments")}
          </Button>
        </div>

        {error && <p className="text-sm text-red-600">{tx("No se pudo cargar la ley", "Could not load the law")}: {error}</p>}
        {!data && !error && (
          <div className="flex items-center gap-2 text-muted-foreground py-20 justify-center">
            <Loader2 className="h-5 w-5 animate-spin" /> {tx("Cargando artículos…", "Loading articles…")}
          </div>
        )}
        {data && groups.length === 0 && (
          <p className="text-center text-muted-foreground py-16 border border-dashed border-border rounded-xl">
            {tx("Ningún artículo coincide con la búsqueda.", "No article matches your search.")}
          </p>
        )}

        <div className="space-y-10">
          {groups.map(([group, articles]) => (
            <section key={group}>
              <h2 className="font-heading font-bold text-lg mb-4 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-muted-foreground shrink-0" /> {group}
              </h2>
              <div className="space-y-4">
                {articles.map((a) => (
                  <article key={a.id} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 mb-3">
                      <div className="min-w-0">
                        <h3 className="font-heading font-semibold">
                          <span className="font-mono text-sm text-muted-foreground mr-2">{a.number}</span>
                          {a.title}
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {a.version > 1 && (
                          <Badge variant="secondary" className="font-mono text-[10px]">v{a.version} · {tx("enmendado", "amended")}</Badge>
                        )}
                        {a.openAmendments > 0 && (
                          <Badge variant="outline" className="text-[10px]">
                            {a.openAmendments} {en ? (a.openAmendments === 1 ? "open amendment" : "open amendments") : a.openAmendments === 1 ? "enmienda abierta" : "enmiendas abiertas"}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">{a.text}</p>
                    {en && !a.translated && (
                      <p className="mt-2 text-[11px] text-muted-foreground">Official Spanish text — this version has no English translation yet.</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Link href={`/amendments/new?article=${a.id}`}>
                        <Button size="sm" className="cursor-pointer">
                          <GitPullRequest className="h-4 w-4" /> {tx("Proponer enmienda", "Propose amendment")}
                        </Button>
                      </Link>
                      <Link href={`/constitution/${a.id}`}>
                        <Button size="sm" variant="outline" className="cursor-pointer">
                          <History className="h-4 w-4" /> {tx("Historial y debate", "History & debate")}
                        </Button>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
