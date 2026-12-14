"use client"

import { useEffect, useRef, useState } from "react"
import { useI18n } from "@/lib/i18n/provider"

const BASE = "/img/democracy-visuals"

/**
 * The 14 s "from an idea to a law" loop. Muted and silent, so it may autoplay;
 * with reduced motion it stays on the poster frame.
 */
export function HeroVideo({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [reduced, setReduced] = useState(false)
  const { locale, tx } = useI18n()
  // English has its own render of the same animation (hero-animacion.en.html).
  const sfx = locale === "en" ? ".en" : ""

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      setReduced(mq.matches)
      if (mq.matches) ref.current?.pause()
      else ref.current?.play().catch(() => {})
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  return (
    <video
      key={sfx}
      ref={ref}
      className={`w-full rounded-2xl shadow-2xl border border-border ${className}`}
      poster={`${BASE}/hero-poster${sfx}.png`}
      autoPlay={!reduced}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={tx("Animación: una idea escrita con tus palabras se convierte en una enmienda, se versiona y se vota", "Animation: an idea in your own words becomes an amendment, is versioned and voted on")}
    >
      <source src={`${BASE}/hero-video${sfx}.webm`} type="video/webm" />
      <source src={`${BASE}/hero-video${sfx}.mp4`} type="video/mp4" />
    </video>
  )
}
