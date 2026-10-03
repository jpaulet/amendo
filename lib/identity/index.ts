// Entry point for identity verification.
//
//   import { getIdentityProvider } from "@/lib/identity"
//
// One provider is configured at a time, chosen by IDENTITY_PROVIDER. Only
// "manual" ships today; a government eID adapter drops in beside it without
// any call site changing.

import { ManualIdentityProvider } from "./manual"
import type { IdentityProvider } from "./provider"

let provider: IdentityProvider | null = null

export function getIdentityProvider(): IdentityProvider {
  if (!provider) {
    const configured = (process.env.IDENTITY_PROVIDER ?? "manual").trim().toLowerCase()
    switch (configured) {
      case "manual":
        provider = new ManualIdentityProvider()
        break
      default:
        // Never silently fall back: a deployment that thinks it is running a
        // real eID check but is not would enfranchise unverified people.
        throw new Error(
          `IDENTITY_PROVIDER="${configured}" is not a known identity provider. ` +
            `Supported: "manual".`
        )
    }
  }
  return provider
}

/** Drop the memoized provider (tests, configuration change). */
export function resetIdentityProvider(): void {
  provider = null
}

export type { IdentityProvider, VerificationSubmission, VerificationOutcome } from "./provider"
