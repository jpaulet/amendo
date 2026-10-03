// Entry point for the voting layer.
//
//   import { getVotingProvider } from "@/lib/vocdoni"
//
// Returns the live provider when credentials are configured, otherwise the
// simulator. Nothing else in the codebase should import from ./live or
// ./simulator directly.

import { getVocdoniConfig, isLiveMode, isVocdoniMisconfigured } from "./config"
import { LiveVotingProvider } from "./live"
import { SimulatedVotingProvider } from "./simulator"
import type { VotingProvider } from "./provider"
import type { VotingMode } from "./types"

let provider: VotingProvider | null = null
let warned = false

export function getVotingProvider(): VotingProvider {
  if (isVocdoniMisconfigured() && !warned) {
    warned = true
    console.error(
      "[vocdoni] Partial configuration detected: some of VOCDONI_API_EMAIL / " +
        "VOCDONI_API_PASSWORD / VOCDONI_ORG_ADDRESS are set but not all. " +
        "Falling back to SIMULATED mode — votes will NOT be verifiable."
    )
  }
  if (!provider) {
    provider = isLiveMode() ? new LiveVotingProvider() : new SimulatedVotingProvider()
  }
  return provider
}

/** Drop the memoized provider (tests, credential rotation). */
export function resetVotingProvider(): void {
  provider = null
  warned = false
}

/** Everything the UI needs to tell citizens what kind of vote this is. */
export interface VotingStatus {
  mode: VotingMode
  live: boolean
  misconfigured: boolean
  apiUrl: string | null
  environment: string | null
  /** Plain-language explanation, safe to render directly. */
  notice: string
}

export function getVotingStatus(): VotingStatus {
  const config = getVocdoniConfig()
  const live = config !== null
  return {
    mode: live ? "LIVE" : "SIMULATED",
    live,
    misconfigured: isVocdoniMisconfigured(),
    apiUrl: config?.apiUrl ?? null,
    environment: config?.env ?? null,
    notice: live
      ? "Votes are cast on the Vocdoni blockchain. Every ballot produces a receipt you can verify independently."
      : "Demonstration mode. Votes are stored in this platform's database only and produce no blockchain proof. Configure Vocdoni credentials to enable verifiable voting.",
  }
}

export { getVocdoniConfig, isLiveMode } from "./config"
export type { VotingProvider } from "./provider"
export * from "./types"
