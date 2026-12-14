"use client"

import { useMemo } from "react"
import { useI18n } from "@/lib/i18n/provider"
import { diffStats, diffWords } from "@/lib/amendment-rules"

/** Inline word diff of a legal text: removed words struck through in red,
 *  added words highlighted in green. Paragraph breaks are preserved. */
export function DiffView({ before, after, className = "" }: { before: string; after: string; className?: string }) {
  const ops = useMemo(() => diffWords(before, after), [before, after])
  return (
    <div className={`whitespace-pre-wrap break-words text-sm leading-relaxed ${className}`}>
      {ops.map((o, i) =>
        o.type === "same" ? (
          <span key={i}>{o.text}</span>
        ) : o.type === "del" ? (
          <del key={i} className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 decoration-red-500/70 rounded-sm px-0.5">
            {o.text}
          </del>
        ) : (
          <ins key={i} className="bg-green-100 text-green-900 dark:bg-green-900/30 dark:text-green-300 no-underline rounded-sm px-0.5">
            {o.text}
          </ins>
        ),
      )}
    </div>
  )
}

export function DiffStats({ before, after }: { before: string; after: string }) {
  const { added, removed } = useMemo(() => diffStats(diffWords(before, after)), [before, after])
  const { tx } = useI18n()
  return (
    <span className="font-mono text-[11px] whitespace-nowrap">
      <span className="text-green-600 dark:text-green-400">+{added}</span>{" "}
      <span className="text-red-600 dark:text-red-400">−{removed}</span>
      <span className="text-muted-foreground"> {tx("palabras", "words")}</span>
    </span>
  )
}
