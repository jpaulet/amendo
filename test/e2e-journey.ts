// End-to-end rehearsal of the whole citizen journey, against a running server.
//
//   npx next start -p 3100
//   node --env-file=.env.local --import tsx test/e2e-journey.ts
//
// Walks the path a real person takes, through real HTTP with real session
// cookies — sign in, verify identity, get approved, get enrolled, cast a
// binding ballot, be refused a second one. It exists because every individual
// piece can pass its own tests while the seams between them are broken, which
// is exactly the state this codebase was in.
//
// Creates its own users and proposal and removes them at the end.

import { randomUUID } from "node:crypto"
import { prisma } from "@/lib/prisma"

const BASE = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3100"
const PASSWORD = "correct-horse-battery-staple"
const tag = randomUUID().slice(0, 8)

let pass = 0
let fail = 0

function check(ok: boolean, label: string, detail = "") {
  if (ok) {
    pass++
    console.log(`  \x1b[32m✓\x1b[0m ${label}`)
  } else {
    fail++
    console.log(`  \x1b[31m✗\x1b[0m ${label}${detail ? ` — ${detail}` : ""}`)
  }
}

/** A cookie jar, because a session is the thing under test. */
class Session {
  private cookies = new Map<string, string>()

  private header(): string {
    return [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ")
  }

  private absorb(res: Response) {
    for (const raw of res.headers.getSetCookie?.() ?? []) {
      const [pair] = raw.split(";")
      const idx = pair.indexOf("=")
      if (idx > 0) this.cookies.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim())
    }
  }

  async fetch(path: string, init: RequestInit = {}): Promise<Response> {
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      redirect: "manual",
      headers: {
        "Content-Type": "application/json",
        ...(this.cookies.size ? { cookie: this.header() } : {}),
        ...(init.headers ?? {}),
      },
    })
    this.absorb(res)
    return res
  }

  async json<T>(path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
    const res = await this.fetch(path, init)
    const body = (await res.json().catch(() => ({}))) as T
    return { status: res.status, body }
  }

  /** Sign in through NextAuth's credentials flow, exactly as the browser does. */
  async signIn(email: string): Promise<boolean> {
    const { body } = await this.json<{ csrfToken: string }>("/api/auth/csrf")
    const form = new URLSearchParams({
      csrfToken: body.csrfToken,
      email,
      password: PASSWORD,
      callbackUrl: `${BASE}/`,
      json: "true",
    })
    await this.fetch("/api/auth/callback/credentials", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    })
    const session = await this.json<{ user?: { id: string } }>("/api/auth/session")
    return Boolean(session.body.user?.id)
  }
}

async function main() {
  const created = { users: [] as string[], proposals: [] as string[] }
  let unverifiedSession: Session | null = null
  const bcrypt = await import("bcryptjs")
  const passwordHash = await bcrypt.hash(PASSWORD, 10)

  try {
    // ── setup: one citizen, one administrator ──────────────────────
    const citizenEmail = `e2e-citizen-${tag}@example.test`
    const adminEmail = `e2e-admin-${tag}@example.test`

    const citizen = await prisma.user.create({
      data: {
        email: citizenEmail,
        name: "E2E Citizen",
        passwordHash,
        // Email already confirmed, so this starts at the rung the identity
        // flow is supposed to lift them off.
        emailVerified: new Date(),
        tier: "CITIZEN",
      },
    })
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: "E2E Admin",
        passwordHash,
        emailVerified: new Date(),
        tier: "VERIFIED",
        isAdmin: true,
      },
    })
    created.users.push(citizen.id, admin.id)

    const proposal = await prisma.proposal.create({
      data: {
        title: `E2E ballot proposal ${tag}`,
        description: "Created by the end-to-end journey rehearsal.",
        category: "GOVERNANCE",
        authorId: admin.id,
      },
    })
    created.proposals.push(proposal.id)

    console.log("\n\x1b[1m1. Sessions\x1b[0m")
    const citizenSession = new Session()
    const adminSession = new Session()
    check(await citizenSession.signIn(citizenEmail), "citizen signs in")
    check(await adminSession.signIn(adminEmail), "administrator signs in")

    // ── the ballot is invisible before anything is set up ──────────
    console.log("\n\x1b[1m2. Before setup\x1b[0m")
    {
      const { body } = await citizenSession.json<{ voter: { canVote: boolean; reason: string } }>(
        `/api/vocdoni/elections/${proposal.id}`
      )
      check(body.voter?.canVote === false, "citizen cannot vote yet")
      // No ballot has been opened, so that is the honest first blocker to
      // report — not the citizen's tier.
      check(
        body.voter?.reason === "NO_ELECTION",
        "and is told the ballot is not open yet",
        `reason was ${body.voter?.reason}`
      )
    }

    // ── identity verification ──────────────────────────────────────
    console.log("\n\x1b[1m3. Identity verification\x1b[0m")
    const documentReference = `${tag}-99887766X`
    {
      const { status, body } = await citizenSession.json<{ status: string; id: string }>(
        "/api/identity/verify",
        {
          method: "POST",
          body: JSON.stringify({ documentType: "DNI", documentReference, note: "E2E run" }),
        }
      )
      check(status === 201 && body.status === "PENDING", "citizen submits a document", `HTTP ${status}`)

      const second = await citizenSession.json<{ code: string }>("/api/identity/verify", {
        method: "POST",
        body: JSON.stringify({ documentType: "DNI", documentReference }),
      })
      check(second.status === 409, "a second submission while one is pending is refused")

      const queue = await adminSession.json<{ pending: Array<{ id: string }> }>(
        "/api/identity/review"
      )
      check(queue.status === 200, "administrator reads the review queue")
      const mine = queue.body.pending.find((p) => p.id === body.id)
      check(Boolean(mine), "the submission is in the queue")

      // The document reference must not be recoverable from the API.
      const serialized = JSON.stringify(queue.body)
      check(
        !serialized.includes(documentReference),
        "the document number is never returned to the reviewer"
      )

      const approve = await adminSession.json<{ status: string }>("/api/identity/review", {
        method: "POST",
        body: JSON.stringify({ decision: "APPROVE", verificationId: body.id }),
      })
      check(approve.status === 200 && approve.body.status === "APPROVED", "administrator approves")

      const after = await prisma.user.findUnique({
        where: { id: citizen.id },
        select: { tier: true, govIdVerified: true, govIdHash: true },
      })
      check(after?.tier === "VERIFIED", "the citizen's tier is now VERIFIED", `tier ${after?.tier}`)
      check(after?.govIdVerified === true, "govIdVerified is set")
      check(
        Boolean(after?.govIdHash) && after!.govIdHash !== documentReference,
        "the stored document hash is not the document"
      )
    }

    // ── duplicate person ───────────────────────────────────────────
    console.log("\n\x1b[1m4. One human, one verified account\x1b[0m")
    {
      const other = await prisma.user.create({
        data: {
          email: `e2e-dupe-${tag}@example.test`,
          name: "E2E Duplicate",
          passwordHash,
          emailVerified: new Date(),
          tier: "CITIZEN",
        },
      })
      created.users.push(other.id)

      const dupeSession = new Session()
      await dupeSession.signIn(`e2e-dupe-${tag}@example.test`)
      unverifiedSession = dupeSession
      const { status, body } = await dupeSession.json<{ code: string }>("/api/identity/verify", {
        method: "POST",
        body: JSON.stringify({ documentType: "DNI", documentReference }),
      })
      check(
        status === 409 && body.code === "DUPLICATE_DOCUMENT",
        "the same document cannot verify a second account",
        `HTTP ${status} ${body.code}`
      )
    }

    // ── census + election ──────────────────────────────────────────
    console.log("\n\x1b[1m5. Census and election\x1b[0m")
    {
      const sync = await adminSession.json<{ synced: number }>("/api/vocdoni/census/sync", {
        method: "POST",
      })
      check(sync.status === 200 && sync.body.synced >= 1, "census sync enrols the new citizen",
        `synced ${sync.body.synced}`)

      const open = await adminSession.json<{ status: string; censusSize: number }>(
        "/api/vocdoni/elections",
        { method: "POST", body: JSON.stringify({ proposalId: proposal.id }) }
      )
      check(open.status === 201 && open.body.status === "READY", "administrator opens the ballot",
        `HTTP ${open.status} status ${open.body.status}`)
      check(open.body.censusSize >= 1, "the election carries a non-empty census",
        `censusSize ${open.body.censusSize}`)
    }

    // ── casting ────────────────────────────────────────────────────
    console.log("\n\x1b[1m6. Casting the ballot\x1b[0m")
    {
      // With a ballot open, an unverified citizen is now told the real reason.
      if (unverifiedSession) {
        const blocked = await unverifiedSession.json<{ voter: { canVote: boolean; reason: string } }>(
          `/api/vocdoni/elections/${proposal.id}`
        )
        check(
          blocked.body.voter?.canVote === false &&
            blocked.body.voter?.reason === "NEEDS_VERIFICATION",
          "an unverified citizen is told they need verification",
          `reason was ${blocked.body.voter?.reason}`
        )
      }

      const state = await citizenSession.json<{ voter: { canVote: boolean } }>(
        `/api/vocdoni/elections/${proposal.id}`
      )
      check(state.body.voter?.canVote === true, "the citizen may now vote")

      const start = await citizenSession.json<{ challengeSent: boolean }>(
        "/api/vocdoni/vote/start",
        { method: "POST", body: JSON.stringify({ proposalId: proposal.id }) }
      )
      check(start.status === 200, "vote flow starts", `HTTP ${start.status}`)

      const cast = await citizenSession.json<{ status: string; receipt: string; verifiable: boolean }>(
        "/api/vocdoni/vote/cast",
        { method: "POST", body: JSON.stringify({ proposalId: proposal.id, choice: 0 }) }
      )
      check(cast.status === 200 && cast.body.status === "CONFIRMED", "the ballot is cast",
        `HTTP ${cast.status} ${cast.body.status}`)
      check(Boolean(cast.body.receipt), "a receipt is returned")
      check(
        cast.body.verifiable === false,
        "and is honestly reported as NOT verifiable in demonstration mode"
      )

      // Second attempt.
      const again = await citizenSession.json<{ code: string }>("/api/vocdoni/vote/start", {
        method: "POST",
        body: JSON.stringify({ proposalId: proposal.id }),
      })
      check(
        again.status === 409 && again.body.code === "ALREADY_VOTED",
        "a second ballot is refused",
        `HTTP ${again.status} ${again.body.code}`
      )

      const ballots = await prisma.vocdoniBallot.count({
        where: { election: { proposalId: proposal.id } },
      })
      check(ballots === 1, "exactly one ballot row exists", `found ${ballots}`)
    }

    // ── proposals + comments now persist ───────────────────────────
    console.log("\n\x1b[1m7. Proposals and comments are database-backed\x1b[0m")
    {
      const create = await citizenSession.json<{ id: string; author: string; category: string }>(
        "/api/proposals",
        {
          method: "POST",
          body: JSON.stringify({
            title: `E2E created proposal ${tag}`,
            description: "Created through the API by the end-to-end rehearsal, with no authorId.",
            category: "Política Económica",
            // Deliberately forged; must be ignored in favour of the session.
            authorId: admin.id,
            authorName: "Somebody Else",
          }),
        }
      )
      check(create.status === 201, "a signed-in citizen creates a proposal", `HTTP ${create.status}`)
      if (create.body.id) created.proposals.push(create.body.id)
      check(
        create.body.author === "E2E Citizen",
        "authorship comes from the session, not the request body",
        `author was ${create.body.author}`
      )
      check(
        create.body.category === "Política Económica",
        "the Spanish display name round-trips",
        `category was ${create.body.category}`
      )

      const row = await prisma.proposal.findUnique({ where: { id: create.body.id } })
      check(row?.authorId === citizen.id, "the row is owned by the signed-in citizen")
      check(row?.category === "ECONOMIC_POLICY", "and stored as the enum", `stored ${row?.category}`)

      const comment = await citizenSession.json<{ id: string; author: string; text: string }>(
        "/api/comments",
        {
          method: "POST",
          body: JSON.stringify({ proposalId: create.body.id, text: "A comment from the E2E run." }),
        }
      )
      check(comment.status === 201, "a comment is posted", `HTTP ${comment.status}`)

      const read = await citizenSession.json<{
        proposal: { id: string }
        comments: Array<{ text: string; author: string }>
      }>(`/api/proposals/${create.body.id}`)
      check(read.status === 200, "the proposal reads back")
      check(
        read.body.comments.some((c) => c.text === "A comment from the E2E run."),
        "and the comment survived the round trip"
      )
      check(
        read.body.comments.every((c) => typeof c.author === "string"),
        "comments carry the field names the page renders"
      )
    }
  } finally {
    const created2 = created
    await prisma.identityVerification.deleteMany({ where: { userId: { in: created2.users } } })
    await prisma.proposal.deleteMany({ where: { id: { in: created2.proposals } } })
    await prisma.user.deleteMany({ where: { id: { in: created2.users } } })
    await prisma.$disconnect()
  }

  console.log(`\n\x1b[1m${pass} passed, ${fail} failed\x1b[0m\n`)
  process.exit(fail === 0 ? 0 : 1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
