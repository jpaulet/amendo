"use client"

import Link from "next/link"
import { MessageSquare } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { DiffStats } from "@/components/diff-view"
import { STATUS_LABEL, STATUS_LABEL_EN, type AmendmentStatus } from "@/lib/amendment-rules"
import { useI18n } from "@/lib/i18n/provider"
import { CONSTITUTION_EN, CONSTITUTION_TITLE_EN } from "@/lib/laws/es/constitucion.en"

export interface AmendmentRow {
  id: string
  title: string
  status: AmendmentStatus
  baseText: string
  proposedText: string
  upvotes: number
  downvotes: number
  commentCount: number
  conflict: boolean
  createdAt: string
  author: { name: string }
  article?: { id: string; number: string; title: string; lawTitle: string; lawId?: string }
}

export const STATUS_BADGE: Record<AmendmentStatus, string> = {
  ABIERTA: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800/40",
  EN_VOTACION: "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800/40",
  APROBADA: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800/40",
  RECHAZADA: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800/40",
  RETIRADA: "bg-muted text-muted-foreground border-border",
}

const date = (iso: string, loc = "es-ES") => new Date(iso).toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" })

export function AmendmentStatusBadge({ status }: { status: AmendmentStatus }) {
  const { locale } = useI18n()
  return <Badge variant="outline" className={`text-[10px] ${STATUS_BADGE[status]}`}>{(locale === "en" ? STATUS_LABEL_EN : STATUS_LABEL)[status]}</Badge>
}

export function AmendmentList({ items }: { items: AmendmentRow[] }) {
  const { locale, tx } = useI18n()
  const en = locale === "en"
  return (
    <ul className="space-y-3">
      {items.map((x) => (
        <li key={x.id}>
          <Link href={`/amendments/${x.id}`} className="block rounded-xl border border-border bg-card p-4 hover:border-foreground/30 transition-colors">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <AmendmentStatusBadge status={x.status} />
              {x.conflict && <Badge variant="outline" className="text-[10px] border-amber-400 text-amber-700 dark:text-amber-300">{tx("Desactualizada", "Outdated")}</Badge>}
              <DiffStats before={x.baseText} after={x.proposedText} />
            </div>
            <p className="font-medium break-words">{x.title}</p>
            {x.article && (
              <p className="text-xs text-muted-foreground mt-0.5">{en && x.article.lawId === "CE" ? CONSTITUTION_TITLE_EN : x.article.lawTitle} · {x.article.number} {(en && CONSTITUTION_EN[x.article.number]?.title) || x.article.title}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{x.author.name} · {date(x.createdAt, en ? "en-GB" : "es-ES")}</span>
              <span>{x.upvotes} {tx("a favor", "for")} · {x.downvotes} {tx("en contra", "against")}</span>
              <span className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {x.commentCount}</span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
