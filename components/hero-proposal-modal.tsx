"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ProposalGenerator } from "@/components/proposal-generator"
import { X } from "lucide-react"

interface HeroProposalModalProps {
  idea: string
  open: boolean
  onClose: () => void
}

export function HeroProposalModal({ idea, open, onClose }: HeroProposalModalProps) {
  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [open, onClose])

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => { document.body.style.overflow = "" }
  }, [open])

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-[61] overflow-y-auto">
        <div className="flex min-h-full items-start justify-center p-4 pt-[5vh]">
          <div
            className="relative w-full max-w-4xl bg-background border border-border rounded-2xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-border bg-background/95 backdrop-blur rounded-t-2xl">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Motor de Políticas con IA</p>
                <h2 className="font-heading text-lg font-bold">Generando propuesta legislativa</h2>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose} className="cursor-pointer -mr-2">
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Modal body */}
            <div className="p-6">
              <ProposalGenerator idea={idea} onPublished={onClose} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
