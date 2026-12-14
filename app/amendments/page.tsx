"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { BookOpen, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AmendmentList, type AmendmentRow } from "@/components/amendment-list"
import { useI18n } from "@/lib/i18n/provider"

const TABS = [
  { id: "", label: "Todas", labelEn: "All" },
  { id: "ABIERTA", label: "Abiertas", labelEn: "Open" },
  { id: "EN_VOTACION", label: "En votación", labelEn: "Voting" },
  { id: "APROBADA", label: "Aprobadas", labelEn: "Approved" },
  { id: "RECHAZADA", label: "Rechazadas", labelEn: "Rejected" },
] as const

export default function AmendmentsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("")
  const [items, setItems] = useState<AmendmentRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { tx } = useI18n()

  useEffect(() => {
    setItems(null)
    fetch(`/api/amendments${tab ? `?status=${tab}` : ""}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Error ${r.status}`))))
      .then((d) => setItems(d.amendments))
      .catch((e: Error) => setError(e.message))
  }, [tab])

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <header className="mb-8">
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-3">{tx("Enmiendas", "Amendments")}</p>
          <h1 className="display-heading !text-[clamp(2rem,4vw,3rem)] mb-4">{tx("Cambios propuestos a la ley vigente", "Proposed changes to the law in force")}</h1>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            {tx("Cada enmienda propone un nuevo texto para un artículo. Se debate, se vota y, si se aprueba, pasa a ser la nueva versión del artículo.", "Each amendment proposes new text for an article. It is debated and voted on and, if approved, becomes the article's new version.")}
          </p>
          <Link href="/constitution" className="inline-block mt-6">
            <Button className="cursor-pointer"><BookOpen className="h-4 w-4" /> {tx("Elegir un artículo para enmendar", "Choose an article to amend")}</Button>
          </Link>
        </header>

        <div role="tablist" className="flex flex-wrap gap-2 mb-6">
          {TABS.map((t) => (
            <Button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              size="sm"
              variant={tab === t.id ? "default" : "outline"}
              onClick={() => setTab(t.id)}
              className="cursor-pointer"
            >
              {tx(t.label, t.labelEn)}
            </Button>
          ))}
        </div>

        {error && <p className="text-sm text-red-600">{tx("No se pudieron cargar las enmiendas", "Could not load amendments")}: {error}</p>}
        {!items && !error && (
          <div className="flex items-center gap-2 text-muted-foreground py-16 justify-center">
            <Loader2 className="h-5 w-5 animate-spin" /> {tx("Cargando…", "Loading…")}
          </div>
        )}
        {items && items.length === 0 && (
          <p className="text-center text-muted-foreground py-16 border border-dashed border-border rounded-xl">
            {tab ? tx("Todavía no hay enmiendas en este estado. Abre la Constitución y propón la primera.", "No amendments with this status yet. Open the Constitution and propose the first one.") : tx("Todavía no hay enmiendas. Abre la Constitución y propón la primera.", "No amendments yet. Open the Constitution and propose the first one.")}
          </p>
        )}
        {items && items.length > 0 && <AmendmentList items={items} />}
      </div>
    </div>
  )
}
