"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle, ArrowLeft, Clock, GitMerge, Loader2, MessageSquare, RefreshCw, ThumbsDown, ThumbsUp, Vote, X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuthGate } from "@/components/auth-gate"
import { AmendmentStatusBadge } from "@/components/amendment-list"
import { DiffStats, DiffView } from "@/components/diff-view"
import { ProposalBallotView } from "@/components/proposal-ballot-view"
import { approvalThreshold, type AmendmentStatus } from "@/lib/amendment-rules"
import { normalizeBallot } from "@/lib/proposal-ballot"
import { useI18n } from "@/lib/i18n/provider"
import { CONSTITUTION_EN, CONSTITUTION_TITLE_EN } from "@/lib/laws/es/constitucion.en"

interface Comment { id: string; body: string; parentId: string | null; createdAt: string; user: { name: string } }
interface Detail {
  id: string
  title: string
  rationale: string
  proposedText: string
  baseText: string
  baseVersion: number
  language?: string
  ballot: unknown
  status: AmendmentStatus
  upvotes: number
  downvotes: number
  votingEndsAt: string | null
  closedAt: string | null
  createdAt: string
  conflict: boolean
  quorum: number
  author: { name: string }
  article: { id: string; lawId: string; lawTitle: string; number: string; title: string; currentText: string; currentVersion: number }
  comments: Comment[]
  myVote: "UP" | "DOWN" | null
  permissions: { isAuthor: boolean; isAdmin: boolean }
}

const when = (iso: string, loc = "es-ES") => new Date(iso).toLocaleString(loc, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })

export default function AmendmentPage({ params }: { params: { id: string } }) {
  const { requireAuth, AuthDialog } = useAuthGate()
  const [d, setD] = useState<Detail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [comment, setComment] = useState("")
  const { locale, tx } = useI18n()
  const en = locale === "en"
  const at = (iso: string) => when(iso, en ? "en-GB" : "es-ES")

  const load = useCallback(() => {
    fetch(`/api/amendments/${params.id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status === 404 ? "404" : `Error ${r.status}`))))
      .then(setD)
      .catch((e: Error) => setError(e.message))
  }, [params.id])
  useEffect(load, [load])

  const call = async (key: string, url: string, init: RequestInit, auth: "vote" | "comment" | "general" = "general") => {
    if (!requireAuth(auth)) return false
    setBusy(key); setError(null)
    try {
      const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`)
      load()
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : tx("Algo ha fallado.", "Something went wrong."))
      return false
    } finally {
      setBusy(null)
    }
  }

  if (!d) {
    return error
      ? <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">{error === "404" ? tx("Enmienda no encontrada", "Amendment not found") : error}</div>
      : <div className="flex items-center gap-2 text-muted-foreground py-32 justify-center"><Loader2 className="h-5 w-5 animate-spin" /> {tx("Cargando…", "Loading…")}</div>
  }

  const ballot = normalizeBallot(d.ballot)
  const total = d.upvotes + d.downvotes
  const share = total ? d.upvotes / total : 0
  const threshold = approvalThreshold(d.article.lawId)
  const lawTitle = en && d.article.lawId === "CE" ? CONSTITUTION_TITLE_EN : d.article.lawTitle
  const articleTitle = (en && CONSTITUTION_EN[d.article.number]?.title) || d.article.title
  const act = (action: string, extra: object = {}) =>
    call(action, `/api/amendments/${d.id}`, { method: "PATCH", body: JSON.stringify({ action, ...extra }) })

  return (
    <div className="min-h-screen py-8">
      <AuthDialog />
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href={`/constitution/${d.article.id}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> {lawTitle} · {d.article.number}
        </Link>

        <header className="mb-6">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <AmendmentStatusBadge status={d.status} />
            <DiffStats before={d.baseText} after={d.proposedText} />
          </div>
          <h1 className="font-heading text-3xl font-bold break-words mb-2">{d.title}</h1>
          <p className="text-sm text-muted-foreground">
            {en
              ? `${d.author.name} proposes changing ${d.article.number} (${articleTitle}) · ${at(d.createdAt)}`
              : `${d.author.name} propone cambiar el ${d.article.number} (${d.article.title}) · ${at(d.createdAt)}`}
          </p>
          {d.language === "en" && (
            <p className="text-xs text-muted-foreground mt-1">
              {tx("Redactada sobre la traducción de referencia en inglés. Si se aprueba, se incorporará cuando exista el texto legal oficial en castellano.", "Drafted against the English reference translation. If approved, it is merged once an official Spanish legal text exists.")}
            </p>
          )}
        </header>

        {d.conflict && (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-900/15 dark:border-amber-800/50 p-4 flex flex-wrap items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-[200px]">
              <p className="text-sm font-medium">{tx("El artículo ha cambiado desde que se redactó esta enmienda", "The article has changed since this amendment was drafted")}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {en
                  ? `It was written against version ${d.baseVersion}; the current one is ${d.article.currentVersion}. It must be updated to the current text before the vote.`
                  : `Se escribió sobre la versión ${d.baseVersion} y la vigente es la ${d.article.currentVersion}. Hay que actualizarla al texto vigente antes de votarla.`}
              </p>
            </div>
            {d.permissions.isAuthor && d.status === "ABIERTA" && (
              <Button size="sm" variant="outline" onClick={() => act("rebase")} disabled={busy !== null} className="cursor-pointer">
                <RefreshCw className="h-4 w-4" /> {tx("Actualizar a la versión vigente", "Update to the current version")}
              </Button>
            )}
          </div>
        )}

        <section className="rounded-xl border border-border bg-card p-6 mb-6">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-3">{tx("Motivo", "Why")}</h2>
          <p className="text-sm leading-relaxed whitespace-pre-line">{d.rationale}</p>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 mb-6">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-3">
            {tx("Cambios sobre la versión", "Changes to version")} {d.baseVersion}
          </h2>
          <DiffView before={d.baseText} after={d.proposedText} />
        </section>

        {/* ── Vote ── */}
        <section className="rounded-xl border-2 border-border p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Vote className="h-5 w-5" />
            <h2 className="font-heading font-bold text-lg">{tx("Votación", "Vote")}</h2>
          </div>

          {d.status === "ABIERTA" && (
            <p className="text-sm text-muted-foreground">
              {tx("En debate. La votación la abre su autor/a cuando el texto está listo; dura 7 días.", "In debate. The author opens the vote when the text is ready; it lasts 7 days.")}
            </p>
          )}

          {d.status !== "ABIERTA" && (
            <>
              <div className="flex justify-between text-xs font-mono mb-1.5">
                <span className="text-green-700 dark:text-green-400">{d.upvotes} {tx("a favor", "for")}</span>
                <span className="text-red-700 dark:text-red-400">{d.downvotes} {tx("en contra", "against")}</span>
              </div>
              <div className="relative h-3 rounded-full bg-red-200 dark:bg-red-900/40 overflow-hidden">
                <div className="absolute inset-y-0 left-0 bg-green-500" style={{ width: `${share * 100}%` }} />
                <div className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${threshold * 100}%` }} title={tx("Mayoría necesaria", "Required majority")} />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {en
                  ? `Needs more than ${Math.round(threshold * 100)}% in favour${d.article.lawId === "CE" ? " (a three-fifths majority, as in Art. 167 of the Constitution)" : ""} and at least ${d.quorum} votes. ${total} so far.`
                  : `Necesita más del ${Math.round(threshold * 100)}% a favor${d.article.lawId === "CE" ? " (mayoría de tres quintos, como en el art. 167 CE)" : ""} y al menos ${d.quorum} votos. Llevan ${total}.`}
              </p>
            </>
          )}

          {d.status === "EN_VOTACION" && (
            <>
              {d.votingEndsAt && (
                <p className="text-xs text-muted-foreground mt-1 inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {tx("Cierra el", "Closes")} {at(d.votingEndsAt)}
                </p>
              )}
              <div className="flex flex-wrap gap-3 mt-4">
                <Button
                  onClick={() => call("UP", `/api/amendments/${d.id}/vote`, { method: "POST", body: JSON.stringify({ voteType: "UP" }) }, "vote")}
                  variant={d.myVote === "UP" ? "default" : "outline"}
                  disabled={busy !== null}
                  aria-pressed={d.myVote === "UP"}
                  className="cursor-pointer"
                >
                  <ThumbsUp className="h-4 w-4" /> {tx("A favor", "For")}
                </Button>
                <Button
                  onClick={() => call("DOWN", `/api/amendments/${d.id}/vote`, { method: "POST", body: JSON.stringify({ voteType: "DOWN" }) }, "vote")}
                  variant={d.myVote === "DOWN" ? "destructive" : "outline"}
                  disabled={busy !== null}
                  aria-pressed={d.myVote === "DOWN"}
                  className="cursor-pointer"
                >
                  <ThumbsDown className="h-4 w-4" /> {tx("En contra", "Against")}
                </Button>
              </div>
              {d.myVote && <p className="text-xs text-muted-foreground mt-2">{tx("Pulsa de nuevo tu opción para retirar el voto.", "Click your choice again to withdraw your vote.")}</p>}
            </>
          )}

          {d.status === "APROBADA" && (
            <p className="text-sm mt-3 inline-flex items-center gap-1.5 text-green-700 dark:text-green-400">
              <GitMerge className="h-4 w-4" /> {d.language === "en" ? tx("Aprobada. Pendiente del texto legal oficial en castellano para incorporarse.", "Approved. It will be merged once an official Spanish legal text exists.") : tx("Aprobada e incorporada como nueva versión del artículo.", "Approved and merged as the article's new version.")}
            </p>
          )}
        </section>

        {/* ── Author / moderator actions ── */}
        {(d.permissions.isAuthor || d.permissions.isAdmin) && (d.status === "ABIERTA" || d.status === "EN_VOTACION") && (
          <div className="flex flex-wrap gap-3 mb-8">
            {d.permissions.isAuthor && d.status === "ABIERTA" && (
              <Button onClick={() => act("abrir_votacion")} disabled={busy !== null || d.conflict} className="cursor-pointer">
                <Vote className="h-4 w-4" /> {tx("Abrir votación", "Open vote")}
              </Button>
            )}
            {d.permissions.isAdmin && d.status === "EN_VOTACION" && (
              <Button variant="outline" onClick={() => act("cerrar_votacion")} disabled={busy !== null} className="cursor-pointer">
                {tx("Cerrar votación ahora", "Close vote now")}
              </Button>
            )}
            <Button variant="ghost" onClick={() => act("retirar")} disabled={busy !== null} className="cursor-pointer text-red-600 hover:text-red-700 dark:text-red-400">
              <X className="h-4 w-4" /> {tx("Retirar enmienda", "Withdraw amendment")}
            </Button>
          </div>
        )}

        {error && <p className="text-sm text-red-600 dark:text-red-400 mb-6">{error}</p>}

        {ballot && (
          <section className="mb-10">
            <ProposalBallotView ballot={ballot} />
          </section>
        )}

        {/* ── Debate ── */}
        <section>
          <h2 className="font-heading font-bold text-xl mb-4 flex items-center gap-2">
            <MessageSquare className="h-5 w-5" /> {tx("Debate", "Debate")} ({d.comments.length})
          </h2>
          <ul className="space-y-3 mb-6">
            {d.comments.map((c) => (
              <li key={c.id} className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground mb-1">{c.user.name} · {at(c.createdAt)}</p>
                <p className="text-sm leading-relaxed whitespace-pre-line break-words">{c.body}</p>
              </li>
            ))}
            {d.comments.length === 0 && <li className="text-sm text-muted-foreground">{tx("Nadie ha comentado todavía.", "No comments yet.")}</li>}
          </ul>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (await call("comment", `/api/amendments/${d.id}/comments`, { method: "POST", body: JSON.stringify({ body: comment }) }, "comment")) setComment("")
            }}
          >
            <label htmlFor="am-comment" className="sr-only">{tx("Tu comentario", "Your comment")}</label>
            <textarea
              id="am-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              maxLength={5000}
              placeholder={tx("Aporta un argumento, un dato o una mejora al texto…", "Add an argument, a fact or an improvement to the text…")}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" disabled={comment.trim().length < 2 || busy !== null} className="mt-2 cursor-pointer">
              {busy === "comment" && <Loader2 className="h-4 w-4 animate-spin" />} {tx("Comentar", "Comment")}
            </Button>
          </form>
        </section>
      </div>
    </div>
  )
}
