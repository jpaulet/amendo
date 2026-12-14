// Spending guard for paid AI calls.
//
// Every call to a paid provider must first take one unit from this quota.
// The counters live in Postgres (table ai_usage), because on a serverless host
// each request may run in a different instance and an in-memory counter would
// not hold. The increment is a single INSERT … ON CONFLICT … RETURNING, so two
// concurrent requests can never both see the last free unit.
//
// Configuration (environment):
//   AI_ENABLED=0            turn paid AI off entirely (the app falls back to
//                           its local, rule-based review)
//   AI_MAX_CALLS_PER_DAY    default 30   (UTC day)
//   AI_MAX_CALLS_PER_HOUR   default 10
//
// This is the in-app layer. The hard ceiling on money is the monthly spend
// limit set on the provider's own console for the key used here.

import { prisma } from "@/lib/prisma"

export class AIQuotaError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AIQuotaError"
  }
}

function intFromEnv(name: string, fallback: number): number {
  const raw = process.env[name]
  if (raw === undefined || raw === "") return fallback
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) && n >= 0 ? n : fallback
}

export function aiEnabled(): boolean {
  return process.env.AI_ENABLED !== "0"
}

async function increment(bucket: string): Promise<number> {
  const rows = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "ai_usage" ("bucket", "count", "updatedAt")
    VALUES (${bucket}, 1, NOW())
    ON CONFLICT ("bucket") DO UPDATE
      SET "count" = "ai_usage"."count" + 1, "updatedAt" = NOW()
    RETURNING "count"`
  return Number(rows[0]?.count ?? Number.MAX_SAFE_INTEGER)
}

/**
 * Take one unit of the AI budget, or throw AIQuotaError.
 * Fails closed: if the counter cannot be read, no paid call is made.
 */
export async function consumeAIQuota(): Promise<void> {
  if (!aiEnabled()) throw new AIQuotaError("Paid AI is disabled (AI_ENABLED=0).")

  const perDay = intFromEnv("AI_MAX_CALLS_PER_DAY", 30)
  const perHour = intFromEnv("AI_MAX_CALLS_PER_HOUR", 10)
  const iso = new Date().toISOString() // UTC
  const day = `day:${iso.slice(0, 10)}`
  const hour = `hour:${iso.slice(0, 13)}`

  let dayCount: number
  let hourCount: number
  try {
    ;[dayCount, hourCount] = await Promise.all([increment(day), increment(hour)])
  } catch (err) {
    console.error("AI quota check failed; refusing the paid call:", err)
    throw new AIQuotaError("AI quota could not be checked.")
  }

  if (dayCount > perDay) throw new AIQuotaError(`Daily AI limit reached (${perDay}).`)
  if (hourCount > perHour) throw new AIQuotaError(`Hourly AI limit reached (${perHour}).`)
}
