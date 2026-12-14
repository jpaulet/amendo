"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, GitPullRequest, Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthGate } from "@/components/auth-gate"
import { DiffStats, DiffView } from "@/components/diff-view"
import { ProposalBallotView } from "@/components/proposal-ballot-view"
import type { ProposalBallot } from "@/lib/proposal-ballot"
import { useI18n } from "@/lib/i18n/provider"
import { articleInEnglish, CONSTITUTION_TITLE_EN } from "@/lib/laws/es/constitucion.en"

interface Article { id: string; lawTitle: string; number: string; title: string; text: string; version: number }

function NewAmendment() {
  const articleId = useSearchParams().get("article")
  const router = useRouter()
  const { requireAuth, AuthDialog } = useAuthGate()
  const [article, setArticle] = useState<Article | null>(null)
  const [title, setTitle] = useState("")
  const [rationale, setRationale] = useState("")
  const [text, setText] = useState("")
  const [ballot, setBallot] = useState<ProposalBallot | null>(null)
  const [busy, setBusy] = useState<"ai" | "submit" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { locale, tx } = useI18n()
  // English: draft against the reference translation when the article
  // still has its original text; otherwise fall back to Spanish.
  const [language, setLanguage] = useState<"es" | "en">("es")

  useEffect(() => {
    if (!articleId) return
    fetch(`/api/law/articles/${articleId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(tx("Artículo no encontrado", "Article not found")))))
      .then((a: Article) => {
        const t = locale === "en" ? articleInEnglish(a.number, a.version) : null
        const shown = t ? { ...a, title: t.title, text: t.text, lawTitle: CONSTITUTION_TITLE_EN } : a
        setLanguage(t ? "en" : "es")
        setArticle(shown); setText(shown.text)
      })
      .catch((e: Error) => setError(e.message))
  }, [articleId, locale])

  if (!articleId) {
    return (
      <p className="text-center text-muted-foreground py-20">
        {tx("Elige primero un artículo en la", "First choose an article in the")} <Link href="/constitution" className="underline">{tx("Constitución", "Constitution")}</Link>.
      </p>
    )
  }
  if (!article) {
    return error
      ? <p className="text-center text-muted-foreground py-20">{error}</p>
      : <div className="flex items-center gap-2 text-muted-foreground py-32 justify-center"><Loader2 className="h-5 w-5 animate-spin" /> {tx("Cargando…", "Loading…")}</div>
  }

  const changed = text.trim() !== article.text.trim()
  const ready = changed && title.trim().length >= 8 && rationale.trim().length >= 30

  // The AI works on the same format as proposals: problem / solution /
  // benefits / ethics, here grounded on the exact text change.
  const generateBallot = async () => {
    setBusy("ai"); setError(null)
    try {
      const idea = language === "en"
        ? `Amendment to ${article.number} (${article.title}) of the ${article.lawTitle}.\n` +
          `Reason: ${rationale}\n\nCurrent text (English reference translation):\n${article.text}\n\nProposed text:\n${text}`
        : `Enmienda al ${article.number} (${article.title}) de la ${article.lawTitle}.\n` +
          `Motivo: ${rationale}\n\nTexto vigente:\n${article.text}\n\nTexto propuesto:\n${text}`
      const res = await fetch("/api/generate-proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, jurisdiction: { scope: "nacional" }, language: locale === "en" ? "en" : "es" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.authorMessage || data.error || `Error ${res.status}`)
      setBallot(data.ballot ?? null)
      if (!title.trim() && data.ballot?.title) setTitle(data.ballot.title)
    } catch (e) {
      setError(e instanceof Error ? e.message : tx("No se pudo generar la ficha.", "Could not generate the ballot."))
    } finally {
      setBusy(null)
    }
  }

  const submit = async () => {
    if (!requireAuth("proposal")) return
    setBusy("submit"); setError(null)
    try {
      const res = await fetch("/api/amendments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId: article.id, title, rationale, proposedText: text, ballot, language }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`)
      router.push(`/amendments/${data.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : tx("No se pudo enviar la enmienda.", "Could not submit the amendment."))
      setBusy(null)
    }
  }

  return (
    <>
      <AuthDialog />
      <Link href={`/constitution/${article.id}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" /> {article.number} · {article.title}
      </Link>
      <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-2">{tx("Nueva enmienda", "New amendment")} · {article.lawTitle}</p>
      <h1 className="font-heading text-3xl font-bold mb-8">{tx("Propón un cambio al", "Propose a change to")} {article.number}</h1>

      <div className="space-y-6">
        <div>
          <Label htmlFor="am-title">{tx("Título de la enmienda", "Amendment title")}</Label>
          <Input id="am-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200}
            placeholder={tx("Ej.: Plazo máximo para dictar sentencia", "e.g. A time limit for court rulings")} className="mt-1.5" />
        </div>

        <div>
          <Label htmlFor="am-why">{tx("¿Por qué este cambio?", "Why this change?")}</Label>
          <textarea id="am-why" value={rationale} onChange={(e) => setRationale(e.target.value)} maxLength={10_000} rows={4}
            placeholder={tx("Explica el problema que resuelve y a quién afecta.", "Explain the problem it solves and who it affects.")}
            className="mt-1.5 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <p className="text-[11px] text-muted-foreground mt-1">{rationale.trim().length}/30 {tx("caracteres mínimo", "characters minimum")}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="am-text">{tx("Nuevo texto del artículo", "New article text")}</Label>
            <textarea id="am-text" value={text} onChange={(e) => setText(e.target.value)} rows={14}
              className="mt-1.5 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm leading-relaxed font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium">{tx("Cambios", "Changes")}</span>
              {changed && <DiffStats before={article.text} after={text} />}
            </div>
            <div className="rounded-md border border-border bg-muted/30 p-3 min-h-[100px]">
              {changed ? <DiffView before={article.text} after={text} /> : (
                <p className="text-sm text-muted-foreground">{tx("Edita el texto de la izquierda para ver aquí los cambios.", "Edit the text on the left to see the changes here.")}</p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">{tx("Ficha de votación con IA (opcional)", "AI ballot summary (optional)")}</p>
            <p className="text-xs text-muted-foreground">{tx("Problema, solución, beneficios cuantificados y revisión de conflictos.", "Problem, solution, quantified benefits and a rights review.")}</p>
          </div>
          <Button variant="outline" onClick={generateBallot} disabled={!changed || rationale.trim().length < 30 || busy !== null} className="cursor-pointer">
            {busy === "ai" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {ballot ? tx("Regenerar ficha", "Regenerate") : tx("Generar ficha", "Generate")}
          </Button>
        </div>
        {ballot && <ProposalBallotView ballot={ballot} />}

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex flex-wrap gap-3">
          <Button onClick={submit} disabled={!ready || busy !== null} className="cursor-pointer">
            {busy === "submit" ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitPullRequest className="h-4 w-4" />}
            {tx("Abrir enmienda", "Open amendment")}
          </Button>
          {!changed && <span className="text-xs text-muted-foreground self-center">{tx("El texto aún es igual al vigente.", "The text is still the same as the current one.")}</span>}
        </div>
      </div>
    </>
  )
}

export default function NewAmendmentPage() {
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        <Suspense fallback={null}><NewAmendment /></Suspense>
      </div>
    </div>
  )
}
