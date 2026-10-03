// Authenticated VocdoniApiClient, memoized per process.
//
// The SaaS API issues short-lived bearer tokens. `VocdoniApiClient` accepts an
// async token getter and resolves it on every request, so we hand it a getter
// that logs in once and refreshes when the token is close to expiring. That
// keeps token lifecycle entirely inside this module.
//
// The login call goes through a SEPARATE, unauthenticated client. That is not
// a stylistic choice: `POST /auth/login` is itself a request, so if it were
// issued by the authenticated client it would resolve the token getter, which
// would start another login, which would resolve the token getter… The getter
// cannot break the cycle with its own in-flight guard either, because the
// re-entry happens synchronously inside the `login()` call expression, before
// the guard has been assigned. The result was a stack overflow on the very
// first authenticated request. An unauthenticated client for login has no
// token to resolve, so the cycle cannot form.

import { VocdoniApiClient } from "@vocdoni/api-client"
import { VotingClient } from "@vocdoni/api-voting"
import { getVocdoniConfig, type VocdoniConfig } from "./config"

interface CachedToken {
  token: string
  /** Epoch ms after which we re-login. */
  expiresAt: number
}

/** Refresh a minute before the server would expire the token. */
const TOKEN_SKEW_MS = 60_000
/** Fallback lifetime when the API does not tell us one. */
const DEFAULT_TOKEN_TTL_MS = 30 * 60_000

let cached: {
  client: VocdoniApiClient
  voting: VotingClient
  config: VocdoniConfig
} | null = null
let token: CachedToken | null = null
let inFlight: Promise<string> | null = null

/**
 * Exchange credentials for a bearer token.
 *
 * `authClient` MUST be an unauthenticated client — see the note at the top of
 * this file.
 */
async function login(config: VocdoniConfig, authClient: VocdoniApiClient): Promise<string> {
  const res = await authClient.auth.login(config.email, config.password)
  if (!res?.token) throw new Error("Vocdoni login returned no token")
  // `expirity` mirrors the API's own (misspelled) field name.
  const expiry = res.expirity ? Date.parse(String(res.expirity)) : NaN
  token = {
    token: res.token,
    expiresAt: Number.isFinite(expiry) ? expiry : Date.now() + DEFAULT_TOKEN_TTL_MS,
  }
  return token.token
}

export interface VocdoniClients {
  client: VocdoniApiClient
  voting: VotingClient
  config: VocdoniConfig
}

/**
 * Returns the shared clients, or null when the platform is not configured for
 * live voting. Never throws on missing config — callers decide.
 */
export function getVocdoniClients(): VocdoniClients | null {
  const config = getVocdoniConfig()
  if (!config) return null
  if (cached && cached.config.apiUrl === config.apiUrl && cached.config.email === config.email) {
    return cached
  }

  // No authToken: this one only ever calls /auth/login, which needs none.
  const authClient = new VocdoniApiClient({ apiUrl: config.apiUrl })

  const client = new VocdoniApiClient({
    apiUrl: config.apiUrl,
    // Lazy + async: resolved on every request, so a long-lived client keeps
    // working across token expiry without the caller knowing.
    authToken: async (): Promise<string> => {
      if (token && token.expiresAt - TOKEN_SKEW_MS > Date.now()) return token.token
      // Collapse concurrent refreshes into one login round-trip.
      if (!inFlight) {
        inFlight = login(config, authClient).finally(() => {
          inFlight = null
        })
      }
      return inFlight
    },
  })

  cached = { client, voting: new VotingClient({ client }), config }
  return cached
}

/** Drop the memoized client — used by tests and after a credential change. */
export function resetVocdoniClients(): void {
  cached = null
  token = null
  inFlight = null
}
