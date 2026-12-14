// Uniform error handling for route handlers.
//
// Domain errors carry their own HTTP status and a message written for a
// citizen, not a developer. Anything unrecognised is logged server-side and
// reported as a generic 500 — internal details never reach the client.

import { NextResponse } from "next/server"
import { ZodError } from "zod"
import { ForbiddenError, UnauthorizedError } from "@/lib/session"
import { VotingError } from "@/lib/vocdoni/service"
import { VocdoniConfigurationError } from "@/lib/vocdoni/live"
import { IdentityError } from "@/lib/identity/service"
import { RateLimitError } from "@/lib/rate-limit"
import { AmendmentError } from "@/lib/amendments"

const VOTING_STATUS: Record<string, number> = {
  NOT_ELIGIBLE: 403,
  ALREADY_VOTED: 409,
  NO_ELECTION: 404,
  ELECTION_CLOSED: 409,
  NO_SESSION: 400,
  PROVIDER_ERROR: 502,
}

const IDENTITY_STATUS: Record<string, number> = {
  ALREADY_VERIFIED: 409,
  ALREADY_PENDING: 409,
  DUPLICATE_DOCUMENT: 409,
  NOT_FOUND: 404,
  NOT_PENDING: 409,
  EMAIL_UNVERIFIED: 403,
}

export function apiError(err: unknown): NextResponse {
  if (err instanceof RateLimitError) {
    return NextResponse.json(
      { error: err.message, code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": String(err.retryAfterSeconds) } }
    )
  }
  if (err instanceof IdentityError) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: IDENTITY_STATUS[err.code] ?? 400 }
    )
  }
  if (err instanceof ZodError) {
    return NextResponse.json({ error: err.issues[0]?.message ?? "Revisa los campos." }, { status: 400 })
  }
  if (err instanceof AmendmentError) {
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status })
  }
  if (err instanceof UnauthorizedError || err instanceof ForbiddenError) {
    return NextResponse.json({ error: err.message }, { status: err.status })
  }
  if (err instanceof VotingError) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: VOTING_STATUS[err.code] ?? 400 }
    )
  }
  if (err instanceof VocdoniConfigurationError) {
    return NextResponse.json(
      { error: "Verifiable voting is not configured on this deployment.", code: "NOT_CONFIGURED" },
      { status: 503 }
    )
  }
  console.error("[api] unhandled error:", err)
  return NextResponse.json({ error: "Something went wrong on our side." }, { status: 500 })
}
