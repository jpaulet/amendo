// Manual review: the adapter that works today, with no vendor account.
//
// A citizen submits a document type and reference; the reference is hashed on
// arrival and an administrator decides. It is honest about what it is — no
// cryptographic assurance, just a human looking at a queue — which is the
// right default for a platform that refuses to fake its guarantees elsewhere.
//
// Replacing it with a real eID integration means adding a sibling file that
// implements IdentityProvider with `isAutomatic: true`, and selecting it in
// index.ts. Nothing else changes.

import type { IdentityProvider, VerificationOutcome, VerificationSubmission } from "./provider"

export class ManualIdentityProvider implements IdentityProvider {
  readonly name = "manual"
  /** A human decides, so submission never settles on the spot. */
  readonly isAutomatic = false

  async submit(_submission: VerificationSubmission): Promise<VerificationOutcome> {
    // The row is created by the service; this adapter only reports that a
    // reviewer must act. It deliberately holds no state of its own.
    return { status: "PENDING", verificationId: "" }
  }
}
