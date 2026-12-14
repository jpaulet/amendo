"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ExternalLink, GitCommit, GitPullRequest, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DiffStats, DiffView } from "@/components/diff-view"
import { AmendmentList, type AmendmentRow } from "@/components/amendment-list"
import { useI18n } from "@/lib/i18n/provider"
import { articleInEnglish, CONSTITUTION_EN, CONSTITUTION_TITLE_EN } from "@/lib/laws/es/constitucion.en"

interface Version {
  version: number
  text: string
  createdAt: string
  author: { id: string; name: string } | null
  amendment: { id: string; title: string; upvotes: number; downvotes: number } | null
}

interface Article {
  id: string
  lawTitle: string
  boeUrl: string | null
  number: string
  title: string
  titleGroup: string
  text: string
  version: number
  versions: Version[]
  amendments: AmendmentRow[]
}

const date = (iso: string, loc = "es-ES") => new Date(iso).toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" })

export default function ArticlePage({ params }: { params: { id: string } }) {
  const [a, setA] = useState<Article | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { locale, tx } = useI18n()
  const en = locale === "en"

  useEffect(() => {
    fetch(`/api/law/articles/${params.id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status === 404 ? "404" : `Error ${r.status}`))))
      .then(setA)
      .catch((e: Error) => setError(e.message))
  }, [params.id])

  if (error) return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">{error === "404" ? tx("Artículo no encontrado", "Article not found") : error}</div>
  if (!a) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-32 justify-center">
        <Loader2 className="h-5 w-5 animate-spin" /> {tx("Cargando…", "Loading…")}
      </div>
    )
  }

  const open = a.amendments.filter((x) => x.status === "ABIERTA" || x.status === "EN_VOTACION")
  const closed = a.amendments.filter((x) => !open.includes(x))
  // English: the reference translation of the original text; amended
  // versions keep their official Spanish wording.
  const enCurrent = en ? articleInEnglish(a.number, a.version) : null
  const enMeta = en ? CONSTITUTION_EN[a.number] : undefined
  const versionText = (v: Version) => (en && v.version === 1 && enMeta ? enMeta.text : v.text)

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/constitution" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> {en ? CONSTITUTION_TITLE_EN : a.lawTitle}
        </Link>

        <header className="mb-8">
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-2">{enMeta?.titleGroup ?? a.titleGroup}</p>
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">
            <span className="text-muted-foreground font-mono text-2xl mr-2">{a.number}</span>{enMeta?.title ?? a.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary" className="font-mono">v{a.version}</Badge>
            <span>{a.versions.length} {en ? (a.versions.length === 1 ? "version" : "versions") : a.versions.length === 1 ? "versión" : "versiones"}</span>
            {a.boeUrl && (
              <a href={a.boeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">
                BOE <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </header>

        <section className="rounded-xl border border-border bg-card p-6 mb-6">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-3">{tx("Texto vigente", "Text in force")}</h2>
          <p className="leading-relaxed whitespace-pre-line">{enCurrent?.text ?? a.text}</p>
          {en && (
            <p className="mt-2 text-[11px] text-muted-foreground">
              {enCurrent ? "English reference translation. Only the Spanish text published in the BOE is legally binding." : "Official Spanish text — this version has no English translation yet."}
            </p>
          )}
          <Link href={`/amendments/new?article=${a.id}`} className="inline-block mt-5">
            <Button className="cursor-pointer"><GitPullRequest className="h-4 w-4" /> {tx("Proponer enmienda", "Propose amendment")}</Button>
          </Link>
        </section>

        <section className="mb-10">
          <h2 className="font-heading font-bold text-xl mb-4">{tx("Enmiendas en curso", "Open amendments")}</h2>
          {open.length === 0 ? (
            <p className="text-sm text-muted-foreground border border-dashed border-border rounded-xl p-6 text-center">
              {tx("No hay enmiendas abiertas para este artículo.", "No open amendments for this article.")}
            </p>
          ) : (
            <AmendmentList items={open} />
          )}
        </section>

        <section className="mb-10">
          <h2 className="font-heading font-bold text-xl mb-4">{tx("Historial", "History")}</h2>
          <ol className="relative border-l border-border ml-3 space-y-6">
            {a.versions.map((v, i) => {
              const prev = a.versions[i + 1]
              return (
                <li key={v.version} className="ml-6">
                  <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-foreground text-background">
                    <GitCommit className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Badge variant="secondary" className="font-mono">v{v.version}</Badge>
                    <span className="text-sm font-medium">
                      {v.amendment ? (
                        <Link href={`/amendments/${v.amendment.id}`} className="hover:underline">{v.amendment.title}</Link>
                      ) : (
                        tx("Texto original", "Original text")
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {v.author ? `${v.author.name} · ` : ""}{date(v.createdAt, en ? "en-GB" : "es-ES")}
                    </span>
                    {prev && <DiffStats before={versionText(prev)} after={versionText(v)} />}
                  </div>
                  {prev && (
                    <div className="rounded-lg border border-border bg-muted/30 p-4">
                      <DiffView before={versionText(prev)} after={versionText(v)} />
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        </section>

        {closed.length > 0 && (
          <section>
            <h2 className="font-heading font-bold text-xl mb-4">{tx("Enmiendas cerradas", "Closed amendments")}</h2>
            <AmendmentList items={closed} />
          </section>
        )}
      </div>
    </div>
  )
}
