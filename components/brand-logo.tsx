"use client"

// Amendo brand mark — three stacked versions of a text with a check: a law
// that changes and gets approved. Same mark as the hero animation and the
// visuals in public/img/democracy-visuals.

import { useI18n } from "@/lib/i18n/provider"

export function BrandMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true" className={className}>
      <rect x="3" y="5" width="20" height="24" rx="5" fill="#4A6CF7" opacity=".85" transform="rotate(-8 13 17)" />
      <rect x="8" y="4" width="20" height="24" rx="5" fill="#7C3AED" opacity=".7" />
      <rect x="12" y="7" width="19" height="23" rx="5" fill="#22C55E" opacity=".55" transform="rotate(8 21 18)" />
      <path d="M11 18l4.5 4.5L24 13" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function BrandLogo({ size = 28, tagline = true }: { size?: number; tagline?: boolean }) {
  const { tx } = useI18n()
  return (
    <span className="flex items-center gap-2">
      <BrandMark size={size} />
      <span className="flex flex-col">
        <span className="font-heading font-bold text-base leading-tight tracking-tight">Amendo</span>
        {tagline && (
          <span className="text-[9px] font-mono text-muted-foreground leading-none tracking-widest uppercase">{tx("Leyes abiertas", "Open laws")}</span>
        )}
      </span>
    </span>
  )
}
