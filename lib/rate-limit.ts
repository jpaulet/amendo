// Request rate limiting.
//
// SCOPE, stated plainly: this is an in-process fixed-window counter. It is
// effective against casual abuse from a single client, and it is NOT a
// distributed rate limiter — each server instance keeps its own counts, so N
// instances allow N times the configured budget. For a public deployment
// behind more than one instance, back this with Redis (the interface below is
// deliberately narrow enough to swap).
//
// It is here because the endpoints it guards are the expensive ones: account
// creation and password reset both send mail, the credentials login runs
// bcrypt at cost 12 (a CPU-exhaustion vector), and starting a vote emails a
// one-time code per call.

export class RateLimitError extends Error {
  constructor(
    message: string,
    readonly retryAfterSeconds: number
  ) {
    super(message)
    this.name = "RateLimitError"
  }
}

interface Window {
  count: number
  /** Epoch ms when this window resets. */
  resetAt: number
}

const buckets = new Map<string, Window>()

/** Stop the map growing without bound on a long-lived process. */
const MAX_TRACKED_KEYS = 10_000

function sweep(now: number): void {
  if (buckets.size < MAX_TRACKED_KEYS) return
  for (const [key, win] of buckets) {
    if (win.resetAt <= now) buckets.delete(key)
  }
  // Still full of live windows: drop the oldest to bound memory. Under this
  // much pressure the limiter is already doing its job.
  if (buckets.size >= MAX_TRACKED_KEYS) {
    const oldest = [...buckets.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt)
    for (const [key] of oldest.slice(0, Math.floor(MAX_TRACKED_KEYS / 4))) buckets.delete(key)
  }
}

export interface RateLimitOptions {
  /** Requests allowed per window. */
  limit: number
  /** Window length in seconds. */
  windowSeconds: number
}

/**
 * Consume one unit of `key`'s budget. Throws RateLimitError when exhausted.
 *
 * `key` should combine the action and the actor, e.g. `register:1.2.3.4`, so
 * separate endpoints do not share a budget.
 */
export function rateLimit(key: string, opts: RateLimitOptions): void {
  const now = Date.now()
  sweep(now)

  const existing = buckets.get(key)
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + opts.windowSeconds * 1000 })
    return
  }

  existing.count++
  if (existing.count > opts.limit) {
    const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
    throw new RateLimitError(
      `Too many requests. Try again in ${retryAfter} second${retryAfter === 1 ? "" : "s"}.`,
      retryAfter
    )
  }
}

/**
 * Best-effort client address.
 *
 * Trusts `x-forwarded-for` only because Next.js sits behind a proxy in every
 * realistic deployment. A client can spoof it when the app is exposed
 * directly, which is one more reason this is a speed bump and not a security
 * boundary.
 */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0]!.trim()
  return request.headers.get("x-real-ip") ?? "unknown"
}

/** Drop all counters — tests only. */
export function resetRateLimits(): void {
  buckets.clear()
}
