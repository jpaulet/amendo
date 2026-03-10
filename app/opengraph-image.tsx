import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "Democracy Project — GitHub for Laws. Wikipedia for Democracy."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {/* Grid pattern overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(circle, rgba(100,149,237,0.1) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Gradient orbs */}
        <div
          style={{
            position: "absolute",
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "rgba(100,149,237,0.15)",
            filter: "blur(80px)",
            top: -100,
            left: -50,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: "rgba(147,112,219,0.15)",
            filter: "blur(80px)",
            bottom: -80,
            right: -30,
          }}
        />

        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "linear-gradient(135deg, #6495ED, #9370DB)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            DP
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "white", fontSize: 28, fontWeight: 700 }}>
              Democracy
            </span>
            <span
              style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: 3,
                textTransform: "uppercase",
              }}
            >
              Project
            </span>
          </div>
        </div>

        {/* Title */}
        <h1
          style={{
            fontSize: 64,
            fontWeight: 800,
            background: "linear-gradient(90deg, #ffffff, rgba(255,255,255,0.7))",
            backgroundClip: "text",
            color: "transparent",
            lineHeight: 1.1,
            textAlign: "center",
            margin: 0,
            padding: "0 60px",
          }}
        >
          GitHub for Laws.
        </h1>
        <h1
          style={{
            fontSize: 64,
            fontWeight: 800,
            background: "linear-gradient(90deg, #6495ED, #9370DB, #50C878)",
            backgroundClip: "text",
            color: "transparent",
            lineHeight: 1.1,
            textAlign: "center",
            margin: 0,
            marginBottom: 24,
          }}
        >
          Wikipedia for Democracy.
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: 22,
            color: "rgba(255,255,255,0.6)",
            textAlign: "center",
            maxWidth: 700,
            lineHeight: 1.5,
            margin: 0,
          }}
        >
          AI-powered policy proposals. Verified voting. Open source. 1 Person = 1 Vote.
        </p>

        {/* Trust bar */}
        <div
          style={{
            display: "flex",
            gap: 32,
            marginTop: 40,
            fontSize: 14,
            color: "rgba(255,255,255,0.4)",
          }}
        >
          <span>Open Source (AGPL-3.0)</span>
          <span>Verified Voting</span>
          <span>AI-Powered</span>
          <span>1 Person = 1 Vote</span>
        </div>
      </div>
    ),
    { ...size }
  )
}
