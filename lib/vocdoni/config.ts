// Vocdoni configuration, resolved once from the environment.
//
// The platform runs in one of two modes and says so out loud:
//
//   LIVE       — credentials present; votes are real, on-chain and verifiable.
//   SIMULATED  — no credentials; votes are recorded in Postgres only and every
//                surface that shows a vote is expected to label it as such.
//
// There is no silent third state. If credentials are present but broken, the
// live provider throws rather than quietly degrading to the simulator — a
// democracy platform must never claim verifiability it does not have.

export interface VocdoniConfig {
  apiUrl: string
  email: string
  password: string
  orgAddress: string
  /** Vocdoni deployment label, surfaced in the UI ("stg" | "prod"). */
  env: string
}

function read(name: string): string {
  return (process.env[name] ?? "").trim()
}

export function getVocdoniConfig(): VocdoniConfig | null {
  const apiUrl = read("VOCDONI_API_URL") || "https://saas-api-stg.vocdoni.net"
  const email = read("VOCDONI_API_EMAIL")
  const password = read("VOCDONI_API_PASSWORD")
  const orgAddress = read("VOCDONI_ORG_ADDRESS")

  // All three are required. A partial configuration is a misconfiguration,
  // not a reason to fall back — surfaced by isVocdoniMisconfigured().
  if (!email || !password || !orgAddress) return null

  return {
    apiUrl,
    email,
    password,
    orgAddress,
    env: read("NEXT_PUBLIC_VOCDONI_ENV") || "stg",
  }
}

/**
 * True when SOME but not all Vocdoni credentials are set. This is almost
 * always a deployment mistake (a half-filled .env), so callers should log it
 * loudly instead of silently simulating.
 */
export function isVocdoniMisconfigured(): boolean {
  const parts = [
    read("VOCDONI_API_EMAIL"),
    read("VOCDONI_API_PASSWORD"),
    read("VOCDONI_ORG_ADDRESS"),
  ]
  const filled = parts.filter(Boolean).length
  return filled > 0 && filled < parts.length
}

export function isLiveMode(): boolean {
  return getVocdoniConfig() !== null
}
