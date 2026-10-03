// Identity verification: the CITIZEN -> VERIFIED write path.
//
// Everything downstream of this file already existed and was correct — the
// eligibility predicate, the pseudonymous census member number, the vote gate.
// What was missing was any way to actually reach VERIFIED, which meant the
// census was guaranteed empty and no binding vote could ever run.
//
// Design constraints, in order of importance:
//
//   1. The identity document is never stored. Only an HMAC of its reference,
//      so the same human cannot hold two verified accounts. Losing the
//      database must not expose anybody's document number.
//   2. Approving is idempotent and auditable: who approved, when, and why a
//      rejection happened.
//   3. Raising the tier does NOT enrol the citizen in the census. That is a
//      separate, explicit admin action (census sync), because enrolment has to
//      be deliberate at a season boundary.

import { createHmac, timingSafeEqual } from "node:crypto"
import { prisma } from "@/lib/prisma"
import { getIdentityProvider } from "./index"
import type { VerificationSubmission } from "./provider"

export class IdentityError extends Error {
  constructor(
    message: string,
    readonly code:
      | "ALREADY_VERIFIED"
      | "ALREADY_PENDING"
      | "DUPLICATE_DOCUMENT"
      | "NOT_FOUND"
      | "NOT_PENDING"
      | "EMAIL_UNVERIFIED"
  ) {
    super(message)
    this.name = "IdentityError"
  }
}

/**
 * Non-reversible fingerprint of an identity document.
 *
 * Keyed on NEXTAUTH_SECRET, which is already required to boot. Its only
 * purpose is equality: "has this document already been used?". It cannot be
 * turned back into the document, and it is not a credential — a reviewer never
 * sees it and it grants nothing.
 *
 * Changing NEXTAUTH_SECRET invalidates duplicate detection for existing rows,
 * exactly as it invalidates census member numbers.
 */
export function documentHashFor(documentType: string, documentReference: string): string {
  const key = process.env.NEXTAUTH_SECRET
  if (!key) throw new Error("NEXTAUTH_SECRET is required to hash identity documents")
  const normalized = documentReference.replace(/[\s-]/g, "").toUpperCase()
  return createHmac("sha256", key)
    .update(`identity:${documentType.toUpperCase()}:${normalized}`)
    .digest("hex")
}

/** Constant-time comparison, so hash equality cannot be probed by timing. */
function hashesEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a, "hex")
  const bb = Buffer.from(b, "hex")
  return ba.length === bb.length && timingSafeEqual(ba, bb)
}

// ─── Submitting ──────────────────────────────────────────────────────

/**
 * A citizen claims an identity. Returns the verification row's status.
 *
 * Refuses when: already VERIFIED, a submission is already in flight, the email
 * is unverified, or the document belongs to somebody else.
 */
export async function submitVerification(submission: VerificationSubmission) {
  const user = await prisma.user.findUnique({
    where: { id: submission.userId },
    select: { id: true, tier: true, emailVerified: true },
  })
  if (!user) throw new IdentityError("Unknown user", "NOT_FOUND")

  if (!user.emailVerified) {
    throw new IdentityError(
      "Confirm your email address before verifying your identity.",
      "EMAIL_UNVERIFIED"
    )
  }
  if (user.tier === "VERIFIED" || user.tier === "EXPERT") {
    throw new IdentityError("Your identity is already verified.", "ALREADY_VERIFIED")
  }

  const inFlight = await prisma.identityVerification.findFirst({
    where: { userId: user.id, status: "PENDING" },
  })
  if (inFlight) {
    throw new IdentityError(
      "You already have a verification awaiting review.",
      "ALREADY_PENDING"
    )
  }

  const documentHash = documentHashFor(submission.documentType, submission.documentReference)

  // One human, one verified account. Check against approved verifications and
  // against the govIdHash already carried by verified users.
  const clash = await prisma.identityVerification.findFirst({
    where: { documentHash, status: "APPROVED", NOT: { userId: user.id } },
    select: { id: true },
  })
  const clashingUser = await prisma.user.findFirst({
    where: { govIdHash: documentHash, NOT: { id: user.id } },
    select: { id: true },
  })
  if (clash || clashingUser) {
    throw new IdentityError(
      "This identity document is already linked to another account.",
      "DUPLICATE_DOCUMENT"
    )
  }

  const provider = getIdentityProvider()
  const created = await prisma.identityVerification.create({
    data: {
      userId: user.id,
      provider: provider.name,
      documentType: submission.documentType,
      documentHash,
      note: submission.note,
      status: "PENDING",
    },
  })

  // An automatic provider (a real eID handshake) can settle immediately.
  const outcome = await provider.submit(submission)
  if (outcome.status === "APPROVED") {
    return approveVerification(created.id, { reviewedBy: null })
  }
  if (outcome.status === "REJECTED") {
    return rejectVerification(created.id, outcome.reason, { reviewedBy: null })
  }

  return created
}

// ─── Reviewing ───────────────────────────────────────────────────────

/**
 * Approve a submission and raise the citizen to VERIFIED.
 *
 * The tier change and the audit row move together, so a half-applied approval
 * is impossible. Enrolling them in the census is deliberately NOT done here.
 */
export async function approveVerification(
  verificationId: string,
  opts: { reviewedBy: string | null }
) {
  const verification = await prisma.identityVerification.findUnique({
    where: { id: verificationId },
  })
  if (!verification) throw new IdentityError("Unknown verification", "NOT_FOUND")
  if (verification.status !== "PENDING") {
    throw new IdentityError(
      `This verification is already ${verification.status.toLowerCase()}.`,
      "NOT_PENDING"
    )
  }

  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: verification.userId },
      data: {
        tier: "VERIFIED",
        govIdVerified: true,
        govIdHash: verification.documentHash,
      },
    })
    return tx.identityVerification.update({
      where: { id: verification.id },
      data: {
        status: "APPROVED",
        reviewedAt: new Date(),
        reviewedBy: opts.reviewedBy,
        rejectionReason: null,
      },
    })
  })
}

/** Refuse a submission. The citizen keeps their current tier and may resubmit. */
export async function rejectVerification(
  verificationId: string,
  reason: string,
  opts: { reviewedBy: string | null }
) {
  const verification = await prisma.identityVerification.findUnique({
    where: { id: verificationId },
  })
  if (!verification) throw new IdentityError("Unknown verification", "NOT_FOUND")
  if (verification.status !== "PENDING") {
    throw new IdentityError(
      `This verification is already ${verification.status.toLowerCase()}.`,
      "NOT_PENDING"
    )
  }

  return prisma.identityVerification.update({
    where: { id: verification.id },
    data: {
      status: "REJECTED",
      reviewedAt: new Date(),
      reviewedBy: opts.reviewedBy,
      rejectionReason: reason,
    },
  })
}

// ─── Reading ─────────────────────────────────────────────────────────

/** What the citizen sees on their own verification page. */
export async function getVerificationState(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { tier: true, emailVerified: true, govIdVerified: true },
  })
  if (!user) throw new IdentityError("Unknown user", "NOT_FOUND")

  const latest = await prisma.identityVerification.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    // Never expose documentHash to a client — it is a stable per-person
    // identifier and has no business leaving the server.
    select: {
      id: true,
      status: true,
      documentType: true,
      rejectionReason: true,
      createdAt: true,
      reviewedAt: true,
    },
  })

  const provider = getIdentityProvider()
  return {
    tier: user.tier,
    emailVerified: !!user.emailVerified,
    isVerified: user.tier === "VERIFIED" || user.tier === "EXPERT",
    canSubmit:
      !!user.emailVerified &&
      user.tier !== "VERIFIED" &&
      user.tier !== "EXPERT" &&
      latest?.status !== "PENDING",
    latest,
    provider: { name: provider.name, isAutomatic: provider.isAutomatic },
  }
}

/** The admin review queue, oldest first so nobody waits indefinitely. */
export async function listPendingVerifications(limit = 50) {
  return prisma.identityVerification.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    take: Math.min(limit, 100),
    select: {
      id: true,
      status: true,
      documentType: true,
      note: true,
      createdAt: true,
      user: { select: { id: true, name: true, email: true, tier: true, createdAt: true } },
    },
  })
}

/**
 * Promote MEMBER -> CITIZEN once the email is confirmed.
 *
 * This rung was also unreachable. CITIZEN does not grant a binding vote; it
 * gates ordinary participation, so confirming the address is the right bar.
 */
export async function promoteToCitizen(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { tier: true, emailVerified: true },
  })
  if (!user?.emailVerified) return null
  if (user.tier !== "MEMBER") return null

  return prisma.user.update({
    where: { id: userId },
    data: { tier: "CITIZEN" },
    select: { id: true, tier: true },
  })
}

export { hashesEqual }
