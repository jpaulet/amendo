// Brand illustrations.
//
// The landing shipped with ten grey boxes reading "Ilustración: …" and zero
// <img> elements, which is what made whole sections read as empty. These are
// the real thing.
//
// Deliberately vector and geometric rather than pictorial: they are drawn from
// the same OKLch tokens as the rest of the interface, so they follow light and
// dark automatically, restyle themselves under the Swiss and Brutalist themes,
// cost nothing to load, and stay sharp at any size. No raster asset to
// generate, optimise, or keep in sync with the palette.
//
// Every one is decorative — `aria-hidden`, with the meaning carried by the
// surrounding copy — so a screen reader is not made to sit through a
// description of an abstract diagram.

import type { ReactNode } from "react"

// ── shared frame ─────────────────────────────────────────────────────

function Frame({
  children,
  ratio = "4/3",
  className = "",
  viewBox = "0 0 400 300",
}: {
  children: ReactNode
  ratio?: string
  className?: string
  viewBox?: string
}) {
  return (
    <div className={`brand-illustration ${className}`} style={{ aspectRatio: ratio }}>
      <svg
        viewBox={viewBox}
        className="h-full w-full"
        fill="none"
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio="xMidYMid meet"
      >
        {children}
      </svg>
    </div>
  )
}

/** Palette pulled from the theme, so these never drift from the interface. */
const C = {
  primary: "var(--primary)",
  accent: "var(--accent)",
  green: "var(--chart-3)",
  amber: "var(--chart-4)",
  line: "var(--border)",
  ink: "var(--foreground)",
  soft: "var(--muted-foreground)",
}

// A faint dotted field, used as a common ground across the set.
function DotField({ w = 400, h = 300, gap = 20 }: { w?: number; h?: number; gap?: number }) {
  const dots = []
  for (let y = gap; y < h; y += gap) {
    for (let x = gap; x < w; x += gap) {
      dots.push(<circle key={`${x}-${y}`} cx={x} cy={y} r={1} fill={C.line} />)
    }
  }
  return <g opacity="0.5">{dots}</g>
}

// ── 1. Hero — citizens converging into shared governance ─────────────

export function HeroCollaboration() {
  // Twelve people around a ring, threads converging on a common centre: many
  // voices, one document.
  const people = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2
    return { x: 200 + Math.cos(a) * 125, y: 200 + Math.sin(a) * 125, i }
  })

  return (
    <Frame ratio="1/1" viewBox="0 0 400 400">
      <DotField w={400} h={400} gap={25} />

      {people.map((p) => (
        <line
          key={`l-${p.i}`}
          x1={p.x}
          y1={p.y}
          x2={200}
          y2={200}
          stroke={C.primary}
          strokeWidth="1"
          opacity="0.28"
        />
      ))}

      <circle cx="200" cy="200" r="125" stroke={C.line} strokeWidth="1.5" fill="none" />

      {people.map((p) => (
        <g key={`p-${p.i}`}>
          <circle
            cx={p.x}
            cy={p.y}
            r="13"
            fill="var(--background)"
            stroke={p.i % 4 === 0 ? C.accent : C.primary}
            strokeWidth="2"
          />
          <circle cx={p.x} cy={p.y - 3} r="4" fill={p.i % 4 === 0 ? C.accent : C.primary} />
          <path
            d={`M ${p.x - 6} ${p.y + 8} a 6 6 0 0 1 12 0`}
            fill={p.i % 4 === 0 ? C.accent : C.primary}
          />
        </g>
      ))}

      {/* The shared document at the centre */}
      <rect
        x="160"
        y="160"
        width="80"
        height="80"
        rx="8"
        fill="var(--background)"
        stroke={C.ink}
        strokeWidth="2"
      />
      {[178, 190, 202, 214].map((y, i) => (
        <line
          key={y}
          x1="176"
          y1={y}
          x2={i === 3 ? 208 : 224}
          y2={y}
          stroke={C.soft}
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />
      ))}
      <circle cx="224" cy="226" r="8" fill={C.green} />
      <path
        d="M 220 226 l 3 3 l 5 -6"
        stroke="var(--background)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Frame>
  )
}

// ── 2. The disconnection — citizens walled off from the institution ──

export function Disconnection() {
  return (
    <Frame>
      <DotField />

      {/* The institution: remote, closed, up on its plinth */}
      <g opacity="0.9">
        <rect x="250" y="95" width="120" height="115" rx="2" fill="var(--muted)" stroke={C.line} strokeWidth="1.5" />
        <path d="M 240 95 L 310 55 L 380 95 Z" fill="var(--muted)" stroke={C.line} strokeWidth="1.5" />
        {[268, 296, 324, 352].map((x) => (
          <rect key={x} x={x} y="120" width="10" height="90" fill="var(--background)" stroke={C.line} strokeWidth="1" />
        ))}
        <rect x="240" y="210" width="140" height="10" rx="1" fill={C.line} />
      </g>

      {/* The wall between */}
      <line x1="205" y1="40" x2="205" y2="270" stroke={C.ink} strokeWidth="2.5" strokeDasharray="10 8" opacity="0.55" />

      {/* Citizens, small and outside, their questions unanswered */}
      {[
        { x: 50, y: 150 },
        { x: 95, y: 190 },
        { x: 45, y: 225 },
        { x: 110, y: 130 },
        { x: 145, y: 205 },
      ].map((p, i) => (
        <g key={i} opacity="0.85">
          <circle cx={p.x} cy={p.y} r="7" fill="none" stroke={C.soft} strokeWidth="2" />
          <path d={`M ${p.x - 9} ${p.y + 22} a 9 11 0 0 1 18 0`} fill="none" stroke={C.soft} strokeWidth="2" />
        </g>
      ))}

      {/* Messages that stop at the wall */}
      {[
        { y: 120, len: 55 },
        { y: 165, len: 40 },
        { y: 215, len: 48 },
      ].map((m, i) => (
        <g key={i}>
          <line
            x1={150}
            y1={m.y}
            x2={150 + m.len}
            y2={m.y}
            stroke={C.amber}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.75"
          />
          <circle cx={150 + m.len + 6} cy={m.y} r="3" fill={C.amber} opacity="0.75" />
        </g>
      ))}
    </Frame>
  )
}

// ── 3. The process — signal becomes law ──────────────────────────────

export function ProcessPipeline() {
  const steps = [
    { label: "Señal", color: C.amber },
    { label: "Idea", color: C.primary },
    { label: "Propuesta", color: C.accent },
    { label: "Ley", color: C.green },
  ]

  return (
    <Frame>
      <DotField />

      {/* The spine */}
      <line x1="60" y1="150" x2="340" y2="150" stroke={C.line} strokeWidth="2" />

      {steps.map((s, i) => {
        const x = 60 + i * 93
        return (
          <g key={s.label}>
            {i < 3 && (
              <path
                d={`M ${x + 26} 150 L ${x + 60} 150`}
                stroke={s.color}
                strokeWidth="2"
                markerEnd=""
                opacity="0.8"
              />
            )}
            {i < 3 && (
              <path
                d={`M ${x + 56} 145 l 7 5 l -7 5`}
                stroke={s.color}
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.8"
              />
            )}

            {/* Each stage grows: a fragment, then a form, then a document */}
            <circle cx={x} cy="150" r={12 + i * 4} fill="var(--background)" stroke={s.color} strokeWidth="2.5" />
            {i === 0 && <circle cx={x} cy="150" r="4" fill={s.color} />}
            {i === 1 && (
              <>
                <line x1={x - 6} y1="147" x2={x + 6} y2="147" stroke={s.color} strokeWidth="2" strokeLinecap="round" />
                <line x1={x - 6} y1="154" x2={x + 2} y2="154" stroke={s.color} strokeWidth="2" strokeLinecap="round" />
              </>
            )}
            {i === 2 && (
              <>
                {[143, 150, 157].map((yy) => (
                  <line key={yy} x1={x - 8} y1={yy} x2={x + 8} y2={yy} stroke={s.color} strokeWidth="2" strokeLinecap="round" />
                ))}
              </>
            )}
            {i === 3 && (
              <path
                d={`M ${x - 8} 150 l 5 6 l 11 -12`}
                stroke={s.color}
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            <text
              x={x}
              y={150 + (12 + i * 4) + 26}
              textAnchor="middle"
              fill={C.soft}
              style={{ font: "600 13px var(--font-heading)" }}
            >
              {s.label}
            </text>
          </g>
        )
      })}

      {/* Deliberation feeding in from above */}
      {[
        { x: 106, n: 3 },
        { x: 199, n: 5 },
        { x: 292, n: 4 },
      ].map((g) => (
        <g key={g.x} opacity="0.5">
          {Array.from({ length: g.n }, (_, k) => (
            <circle key={k} cx={g.x - 16 + k * 8} cy={72 + (k % 2) * 9} r="3" fill={C.primary} />
          ))}
          <line x1={g.x} y1="92" x2={g.x} y2="120" stroke={C.primary} strokeWidth="1.5" strokeDasharray="3 4" />
        </g>
      ))}
    </Frame>
  )
}

// ── 4. Full-width band — the whole ecosystem ─────────────────────────

export function EcosystemBand() {
  const columns = [
    { x: 130, label: "Señales", color: C.amber, bars: [26, 34, 20, 30] },
    { x: 350, label: "Propuestas", color: C.primary, bars: [40, 30, 46] },
    { x: 570, label: "Votación", color: C.accent, bars: [50, 50] },
    { x: 790, label: "Constitución", color: C.green, bars: [60] },
  ]

  return (
    <Frame ratio="21/9" viewBox="0 0 920 394">
      <DotField w={920} h={394} gap={30} />

      {/* Flow between the four stages */}
      {columns.slice(0, 3).map((c, i) => (
        <g key={i}>
          <path
            d={`M ${c.x + 78} 197 C ${c.x + 130} 197, ${columns[i + 1].x - 130} 197, ${columns[i + 1].x - 78} 197`}
            stroke={columns[i + 1].color}
            strokeWidth="2"
            fill="none"
            opacity="0.45"
            strokeDasharray="6 6"
          />
          <path
            d={`M ${columns[i + 1].x - 84} 191 l 7 6 l -7 6`}
            stroke={columns[i + 1].color}
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </g>
      ))}

      {columns.map((c) => (
        <g key={c.label}>
          <circle cx={c.x} cy="197" r="74" fill="var(--background)" stroke={c.color} strokeWidth="2" opacity="0.9" />
          <circle cx={c.x} cy="197" r="74" fill={c.color} opacity="0.06" />

          {c.bars.map((h, k) => {
            const total = c.bars.length
            const bw = 15
            const gapX = 9
            const startX = c.x - ((bw + gapX) * total - gapX) / 2
            return (
              <rect
                key={k}
                x={startX + k * (bw + gapX)}
                y={197 + 28 - h}
                width={bw}
                height={h}
                rx="3"
                fill={c.color}
                opacity={0.55 + k * 0.12}
              />
            )
          })}

          <text
            x={c.x}
            y="300"
            textAnchor="middle"
            fill={C.soft}
            style={{ font: "600 15px var(--font-heading)" }}
          >
            {c.label}
          </text>
        </g>
      ))}

      {/* One person, one vote — a row of equal marks along the base */}
      <g opacity="0.35">
        {Array.from({ length: 46 }, (_, i) => (
          <rect key={i} x={40 + i * 19} y="352" width="9" height="9" rx="2" fill={C.primary} />
        ))}
      </g>
    </Frame>
  )
}

// ── 5. Signal feed — community activity ──────────────────────────────

export function SignalFeed() {
  const rows = [
    { w: 250, s: 82, c: C.amber },
    { w: 205, s: 64, c: C.primary },
    { w: 275, s: 51, c: C.accent },
    { w: 190, s: 37, c: C.primary },
  ]

  return (
    <Frame ratio="16/9" viewBox="0 0 400 225">
      <DotField w={400} h={225} gap={22} />

      {rows.map((r, i) => {
        const y = 26 + i * 48
        return (
          <g key={i}>
            <rect
              x="26"
              y={y}
              width="348"
              height="38"
              rx="7"
              fill="var(--background)"
              stroke={C.line}
              strokeWidth="1.5"
            />
            <rect x="36" y={y + 12} width="4" height="14" rx="2" fill={r.c} />
            <line
              x1="50"
              y1={y + 14}
              x2={50 + r.w * 0.62}
              y2={y + 14}
              stroke={C.ink}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.75"
            />
            <line
              x1="50"
              y1={y + 25}
              x2={50 + r.w * 0.42}
              y2={y + 25}
              stroke={C.soft}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.5"
            />
            {/* Support count */}
            <path
              d={`M 340 ${y + 22} l 5 -6 l 5 6`}
              stroke={r.c}
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="345"
              y={y + 32}
              textAnchor="middle"
              fill={C.soft}
              style={{ font: "600 9px var(--font-mono)" }}
            >
              {r.s}
            </text>
          </g>
        )
      })}
    </Frame>
  )
}

// ── 6. Small card illustrations ──────────────────────────────────────

function Card({ children }: { children: ReactNode }) {
  return (
    <Frame ratio="16/10" viewBox="0 0 320 200" className="brand-illustration-card">
      <DotField w={320} h={200} gap={24} />
      {children}
    </Frame>
  )
}

/** Speech fragments — a citizen naming a frustration. */
export function CardSignal() {
  return (
    <Card>
      {[
        { x: 46, y: 52, w: 120, c: C.amber },
        { x: 118, y: 100, w: 150, c: C.primary },
        { x: 60, y: 148, w: 100, c: C.accent },
      ].map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={b.w} height="30" rx="15" fill="var(--background)" stroke={b.c} strokeWidth="2" />
          <line
            x1={b.x + 14}
            y1={b.y + 15}
            x2={b.x + b.w - 20}
            y2={b.y + 15}
            stroke={b.c}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path d={`M ${b.x + 20} ${b.y + 30} l 0 8 l 10 -8`} fill="var(--background)" stroke={b.c} strokeWidth="2" strokeLinejoin="round" />
        </g>
      ))}
    </Card>
  )
}

/** Raw text on the left, structured legislative package on the right. */
export function CardPropose() {
  return (
    <Card>
      <rect x="26" y="46" width="100" height="108" rx="6" fill="var(--background)" stroke={C.line} strokeWidth="1.5" />
      {[64, 76, 88, 100, 112, 124].map((y, i) => (
        <line key={y} x1="38" y1={y} x2={i % 3 === 2 ? 96 : 114} y2={y} stroke={C.soft} strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
      ))}

      <path d="M 138 100 L 172 100" stroke={C.accent} strokeWidth="2" />
      <path d="M 166 94 l 7 6 l -7 6" stroke={C.accent} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="155" cy="76" r="9" fill="none" stroke={C.accent} strokeWidth="2" />
      <path d="M 155 71 l 1.6 3.4 l 3.4 1.6 l -3.4 1.6 l -1.6 3.4 l -1.6 -3.4 l -3.4 -1.6 l 3.4 -1.6 Z" fill={C.accent} />

      <rect x="192" y="34" width="102" height="132" rx="6" fill="var(--background)" stroke={C.accent} strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="204" y={48 + i * 30} width="10" height="10" rx="2" fill={C.accent} opacity="0.8" />
          <line x1="222" y1={53 + i * 30} x2="282" y2={53 + i * 30} stroke={C.soft} strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          <line x1="222" y1={62 + i * 30} x2="264" y2={62 + i * 30} stroke={C.soft} strokeWidth="2" strokeLinecap="round" opacity="0.3" />
        </g>
      ))}
    </Card>
  )
}

/** A sealed ballot and its verifiable receipt. */
export function CardVote() {
  return (
    <Card>
      <rect x="96" y="72" width="128" height="86" rx="6" fill="var(--background)" stroke={C.ink} strokeWidth="2" />
      <path d="M 96 72 L 160 118 L 224 72" fill="none" stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />

      {/* The ballot going in */}
      <rect x="128" y="26" width="64" height="46" rx="4" fill="var(--background)" stroke={C.primary} strokeWidth="2" />
      <path d="M 146 50 l 6 7 l 14 -16" stroke={C.green} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      {/* Equal weight: identical marks */}
      <g opacity="0.7">
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={104 + i * 17} y="170" width="10" height="10" rx="2" fill={C.primary} />
        ))}
      </g>

      {/* Receipt */}
      <g opacity="0.85">
        <circle cx="252" cy="118" r="16" fill="none" stroke={C.green} strokeWidth="2" strokeDasharray="3 3" />
        <path d="M 245 118 l 5 5 l 10 -11" stroke={C.green} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Card>
  )
}

/** Versioned amendments stacking into a living constitution. */
export function CardIncorporate() {
  return (
    <Card>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={60 + i * 14}
          y={40 + i * 16}
          width="150"
          height="110"
          rx="6"
          fill="var(--background)"
          stroke={i === 2 ? C.green : C.line}
          strokeWidth={i === 2 ? 2.5 : 1.5}
          opacity={i === 2 ? 1 : 0.55}
        />
      ))}
      {[92, 106, 120, 134].map((y, i) => (
        <line key={y} x1="104" y1={y} x2={i === 3 ? 176 : 200} y2={y} stroke={C.soft} strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
      ))}
      {/* Version tags */}
      {["v1", "v2", "v3"].map((v, i) => (
        <text
          key={v}
          x={224 + i * 2}
          y={54 + i * 16}
          fill={i === 2 ? C.green : C.soft}
          style={{ font: "600 10px var(--font-mono)" }}
          opacity={i === 2 ? 1 : 0.5}
        >
          {v}
        </text>
      ))}
      <circle cx="246" cy="150" r="13" fill={C.green} opacity="0.15" />
      <path d="M 239 150 l 5 5 l 10 -11" stroke={C.green} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Card>
  )
}

/** Open ledger — every change auditable. */
export function CardTransparency() {
  return (
    <Card>
      <rect x="46" y="40" width="228" height="120" rx="6" fill="var(--background)" stroke={C.line} strokeWidth="1.5" />
      <line x1="46" y1="68" x2="274" y2="68" stroke={C.line} strokeWidth="1.5" />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <circle cx="66" cy={88 + r * 26} r="5" fill={[C.green, C.primary, C.accent][r]} />
          <line x1="82" y1={88 + r * 26} x2="206" y2={88 + r * 26} stroke={C.soft} strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
          <line x1="220" y1={88 + r * 26} x2="256" y2={88 + r * 26} stroke={C.soft} strokeWidth="2.5" strokeLinecap="round" opacity="0.25" />
        </g>
      ))}
      {[60, 80, 100].map((x) => (
        <rect key={x} x={x} y="52" width="10" height="8" rx="2" fill={C.soft} opacity="0.3" />
      ))}
      {/* Magnifier */}
      <circle cx="238" cy="132" r="20" fill="none" stroke={C.ink} strokeWidth="2.5" opacity="0.8" />
      <line x1="252" y1="146" x2="266" y2="160" stroke={C.ink} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    </Card>
  )
}

/** Collective ownership — a fork/merge graph. */
export function CardCollaboration() {
  return (
    <Card>
      <path d="M 60 150 C 110 150, 110 60, 160 60" stroke={C.primary} strokeWidth="2.5" fill="none" />
      <path d="M 60 150 L 260 150" stroke={C.ink} strokeWidth="2.5" fill="none" opacity="0.75" />
      <path d="M 160 60 C 210 60, 210 150, 260 150" stroke={C.primary} strokeWidth="2.5" fill="none" />
      <path d="M 110 150 C 150 150, 150 200, 196 200" stroke={C.accent} strokeWidth="2.5" fill="none" opacity="0.7" />

      {[
        { x: 60, y: 150, c: C.ink },
        { x: 160, y: 60, c: C.primary },
        { x: 110, y: 150, c: C.ink },
        { x: 260, y: 150, c: C.green },
        { x: 196, y: 200, c: C.accent },
      ].map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r="9" fill="var(--background)" stroke={n.c} strokeWidth="2.5" />
      ))}
    </Card>
  )
}

/** One person, one vote — equal marks, no weighting. */
export function CardEquality() {
  return (
    <Card>
      <g>
        {Array.from({ length: 24 }, (_, i) => {
          const col = i % 8
          const row = Math.floor(i / 8)
          return (
            <g key={i}>
              <circle
                cx={68 + col * 26}
                cy={66 + row * 36}
                r="11"
                fill="var(--background)"
                stroke={C.primary}
                strokeWidth="2"
              />
              <circle cx={68 + col * 26} cy={66 + row * 36} r="4" fill={C.primary} opacity="0.85" />
            </g>
          )
        })}
      </g>
      <text
        x="160"
        y="186"
        textAnchor="middle"
        fill={C.soft}
        style={{ font: "600 12px var(--font-mono)" }}
      >
        1 = 1
      </text>
    </Card>
  )
}

/** Writing a proposal — the AI prompt box. */
export function CardCreate() {
  return (
    <Card>
      <rect x="40" y="52" width="240" height="96" rx="8" fill="var(--background)" stroke={C.primary} strokeWidth="2" />
      {[76, 92, 108].map((y, i) => (
        <line key={y} x1="58" y1={y} x2={i === 2 ? 190 : 246} y2={y} stroke={C.soft} strokeWidth="3" strokeLinecap="round" opacity={0.5 - i * 0.1} />
      ))}
      <rect x="58" y="120" width="2" height="14" fill={C.primary}>
        <animate attributeName="opacity" values="1;0;1" dur="1.2s" repeatCount="indefinite" />
      </rect>
      <circle cx="252" cy="128" r="13" fill={C.primary} />
      <path d="M 247 128 l 4 4 l 7 -8" stroke="var(--primary-foreground)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Card>
  )
}

/** Browsing what exists — a stack of proposals. */
export function CardBrowse() {
  return (
    <Card>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect
            x="46"
            y={40 + i * 42}
            width="228"
            height="34"
            rx="6"
            fill="var(--background)"
            stroke={C.line}
            strokeWidth="1.5"
          />
          <rect x="58" y={50 + i * 42} width="4" height="14" rx="2" fill={[C.primary, C.accent, C.green][i]} />
          <line x1="72" y1={57 + i * 42} x2={200 - i * 26} y2={57 + i * 42} stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          <rect x="228" y={49 + i * 42} width="34" height="16" rx="8" fill={[C.primary, C.accent, C.green][i]} opacity="0.15" />
        </g>
      ))}
    </Card>
  )
}

// ── registry for the string-keyed card slots ─────────────────────────

/**
 * The landing lists its cards as data with an `img` string. Rather than
 * rewrite those arrays into component references, map the strings here — one
 * place to look when a card shows the wrong picture.
 */
const CARD_BY_KEY: Record<string, () => ReactNode> = {
  "Ciudadanos compartiendo frustraciones": CardSignal,
  "La IA estructurando políticas": CardPropose,
  "Votación anónima verificada": CardVote,
  "Constitución viva evolucionando": CardIncorporate,
  "Transparencia total": CardTransparency,
  "Colaboración abierta": CardCollaboration,
  "Una persona un voto": CardEquality,
  "Crear una propuesta": CardCreate,
  "Explorar propuestas": CardBrowse,
}

export function CardIllustration({ name }: { name: string }) {
  const Component = CARD_BY_KEY[name]
  // An unmapped key gets the neutral browse card rather than a hole, so adding
  // a card to the landing never leaves a blank rectangle.
  if (!Component) return <CardBrowse />
  return <Component />
}
