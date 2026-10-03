// The contract every identity-verification backend satisfies.
//
// Only VERIFIED and EXPERT citizens enter the binding-vote census
// (lib/vocdoni/census.ts). Until something can raise a citizen to VERIFIED the
// census is empty by construction, so this is the write path the whole voting
// layer depends on.
//
// It is deliberately shaped like the voting provider: one interface, a working
// adapter today, and a seam for a real government eID integration later.
// Swapping in a vendor must not require touching routes or UI — only this
// directory.

export type IdentityProviderName = "manual" | (string & {})

/** What a citizen submits to claim an identity. */
export interface VerificationSubmission {
  userId: string
  /** Document TYPE only — "DNI", "NIE", "passport". Never a number. */
  documentType: string
  /**
   * The document reference. It is hashed immediately and never persisted in
   * the clear; nothing downstream of `submit()` ever sees this value.
   */
  documentReference: string
  /** Optional message to the reviewer. */
  note?: string
}

export type VerificationOutcome =
  | { status: "PENDING"; verificationId: string }
  | { status: "APPROVED"; verificationId: string }
  | { status: "REJECTED"; verificationId: string; reason: string }

export interface IdentityProvider {
  readonly name: IdentityProviderName

  /**
   * True when this provider decides by itself (a real eID handshake), false
   * when a human reviewer must act. The UI uses it to choose between "you are
   * verified" and "your submission is queued".
   */
  readonly isAutomatic: boolean

  /**
   * Begin verification. Returns PENDING when a reviewer must decide, or a
   * terminal status when the provider can settle it on the spot.
   */
  submit(submission: VerificationSubmission): Promise<VerificationOutcome>
}
