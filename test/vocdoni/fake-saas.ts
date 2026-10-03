// A stand-in for the Vocdoni SaaS API, good enough to drive the REAL
// LiveVotingProvider through a complete election.
//
// Why this exists
// ───────────────
// The live provider was written against the SDK's documented surface and then
// never executed, because running it requires a Vocdoni organisation. Types
// alone do not catch the interesting class of mistake here: `processId`,
// `questionId`, `upstreamId` and `chainId` are all `string`, so passing the
// wrong one typechecks perfectly and 404s at runtime. Two such defects were
// live in this codebase.
//
// Only the HTTP transport is faked. Everything above it is real: the real
// @vocdoni/api-client builds the requests, the real EphemeralSigner produces
// the keypair, the real BallotEncryptor seals the ballot and the real protobuf
// encoder marshals the transaction. So this exercises every line of
// lib/vocdoni/live.ts except the Vochain's acceptance of the envelope.
//
// The fake deliberately reproduces the awkward parts of the real backend:
//
//   • it emits question status "READY" on the wire, which the client rewrites
//     to "ONGOING" — so status mapping is tested against what actually arrives
//   • `encryptionKeys` is absent on the first read and appears only on a later
//     poll, as the keykeepers publish it
//   • the memberbase is paginated, three pages deep
//   • addMembers answers asynchronously with a jobId
//   • the CSP refuses to sign twice for the same member and election
//
// Ids are shaped like the real ones (24-hex process/question Mongo ObjectIDs,
// 64-hex on-chain election ids) because confusing them is the exact failure
// mode this is here to catch.

import { createServer, type Server } from "node:http"
import { randomBytes } from "node:crypto"
import nacl from "tweetnacl"
import type {
  AddMembersResponse,
  AuthResponse,
  JobStatusResponse,
  OrgMember,
  OrganizationMembersResponse,
  ProcessCheckResponse,
  PublicQuestionResponse,
  VotingProcessResponse,
  VotingProcessResultsResponse,
} from "@vocdoni/api-types"

const hex = (bytes: number) => randomBytes(bytes).toString("hex")
const toHex = (b: Uint8Array) => Buffer.from(b).toString("hex")

/** How many members a single page of the memberbase holds. */
export const MEMBER_PAGE_SIZE = 2

interface Question {
  id: string
  upstreamId: string
  title: unknown
  choices: Array<{ title: unknown; value: number }>
  secretUntilTheEnd: boolean
  metadata?: Record<string, unknown>
  /** Reads before this many getQuestion calls report no encryption keys. */
  encryptionKeysAfter: number
  reads: number
}

interface Process {
  id: string
  chainId: string
  published: boolean
  startDate: string
  endDate: string
  censusSize: number
  memberIds: string[]
  questions: Question[]
  /** upstreamId → tally row, indexed by choice value. */
  tally: Map<string, number[]>
}

interface AuthSession {
  token: string
  memberNumber: string
  verified: boolean
}

export interface FakeSaasOptions {
  /** OTP the CSP will accept. */
  otp?: string
  /** Make addMembers answer with a jobId instead of inserting inline. */
  asyncAddMembers?: boolean
  /** getQuestion reads before encryptionKeys are published. */
  encryptionKeysAfter?: number
}

/** One recorded request, so tests can assert on the exact wire traffic. */
export interface RecordedRequest {
  method: string
  path: string
  body: unknown
}

export class FakeSaas {
  private server: Server | null = null
  private readonly processes = new Map<string, Process>()
  private readonly sessions = new Map<string, AuthSession>()
  private readonly jobs = new Map<string, JobStatusResponse>()
  private readonly members: OrgMember[] = []
  /** `${upstreamId}:${memberNumber}` for every ballot the CSP has signed. */
  private readonly signed = new Set<string>()
  private readonly opts: Required<FakeSaasOptions>

  /** Every request received, in order. */
  readonly requests: RecordedRequest[] = []

  /** The election encryption keypair. Tests can open sealed ballots with it. */
  readonly encryptionKeyPair = nacl.box.keyPair()

  constructor(opts: FakeSaasOptions = {}) {
    this.opts = {
      otp: opts.otp ?? "123456",
      asyncAddMembers: opts.asyncAddMembers ?? true,
      encryptionKeysAfter: opts.encryptionKeysAfter ?? 1,
    }
  }

  async start(): Promise<string> {
    this.server = createServer((req, res) => {
      const chunks: Buffer[] = []
      req.on("data", (c) => chunks.push(c))
      req.on("end", () => {
        let body: unknown
        const raw = Buffer.concat(chunks).toString()
        if (raw) {
          try {
            body = JSON.parse(raw)
          } catch {
            body = raw
          }
        }
        const url = new URL(req.url ?? "/", "http://localhost")
        this.requests.push({ method: req.method ?? "GET", path: url.pathname, body })

        try {
          const result = this.route(req.method ?? "GET", url, body)
          if (result === undefined) {
            res.writeHead(404, { "content-type": "application/json" })
            res.end(JSON.stringify({ error: `no such route ${req.method} ${url.pathname}` }))
            return
          }
          res.writeHead(200, { "content-type": "application/json" })
          res.end(JSON.stringify(result))
        } catch (err) {
          const status = err instanceof HttpError ? err.status : 500
          res.writeHead(status, { "content-type": "application/json" })
          res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }))
        }
      })
    })

    await new Promise<void>((resolve) => this.server!.listen(0, "127.0.0.1", resolve))
    const addr = this.server!.address()
    if (!addr || typeof addr === "string") throw new Error("fake SaaS failed to bind")
    return `http://127.0.0.1:${addr.port}`
  }

  async stop(): Promise<void> {
    if (!this.server) return
    await new Promise<void>((resolve, reject) =>
      this.server!.close((e) => (e ? reject(e) : resolve()))
    )
    this.server = null
  }

  /** Seed the memberbase so pagination has something to page over. */
  seedMembers(count: number): OrgMember[] {
    const seeded: OrgMember[] = []
    for (let i = 0; i < count; i++) {
      const m: OrgMember = { id: hex(12), memberNumber: `seeded-${i}`, email: `seeded${i}@example.org` }
      this.members.push(m)
      seeded.push(m)
    }
    return seeded
  }

  memberCount(): number {
    return this.members.length
  }

  /** Paths of every request received, for assertions. */
  pathsFor(method: string): string[] {
    return this.requests.filter((r) => r.method === method).map((r) => r.path)
  }

  private route(method: string, url: URL, body: unknown): unknown {
    const p = url.pathname
    const b = (body ?? {}) as Record<string, never>

    // ── auth ────────────────────────────────────────────────────────
    if (method === "POST" && p === "/auth/login") {
      return { token: `jwt_${hex(8)}`, expirity: new Date(Date.now() + 30 * 60_000).toISOString() }
    }

    // ── organisation memberbase ─────────────────────────────────────
    const orgMembers = /^\/organizations\/([^/]+)\/members$/.exec(p)
    if (orgMembers && method === "POST") return this.addMembers(b)
    if (orgMembers && method === "GET") return this.listMembers(url)

    // ── process lifecycle ───────────────────────────────────────────
    if (method === "POST" && p === "/processes") return this.createProcess(b)

    const publish = /^\/processes\/([0-9a-f]{24})\/publish$/.exec(p)
    if (publish && method === "POST") return this.publish(publish[1])

    const question = /^\/processes\/([0-9a-f]{24})\/questions\/([^/]+)$/.exec(p)
    if (question && method === "GET") return this.getQuestion(question[1], question[2])

    const results = /^\/processes\/([0-9a-f]{24})\/results$/.exec(p)
    if (results && method === "GET") return this.getResults(results[1])

    // ── CSP voter surface ───────────────────────────────────────────
    const auth0 = /^\/processes\/([0-9a-f]{24})\/auth\/0$/.exec(p)
    if (auth0 && method === "POST") return this.authStep0(auth0[1], b)

    const auth1 = /^\/processes\/([0-9a-f]{24})\/auth\/1$/.exec(p)
    if (auth1 && method === "POST") return this.authStep1(b)

    const check = /^\/processes\/([0-9a-f]{24})\/check$/.exec(p)
    if (check && method === "POST") return this.check(check[1], b)

    const sign = /^\/processes\/([0-9a-f]{24})\/sign$/.exec(p)
    if (sign && method === "POST") return this.sign(b)

    // ── relay + jobs ────────────────────────────────────────────────
    if (method === "POST" && p === "/vote") return this.relayVote(b)

    const job = /^\/jobs\/(.+)$/.exec(p)
    if (job && method === "GET") {
      const found = this.jobs.get(job[1])
      if (!found) throw new HttpError(404, `unknown job ${job[1]}`)
      return found
    }

    // Must come last: `/processes/{id}` would otherwise shadow its subpaths.
    const process = /^\/processes\/([0-9a-f]{24})$/.exec(p)
    if (process && method === "GET") return this.getProcess(process[1])

    return undefined
  }

  // ── handlers ──────────────────────────────────────────────────────

  private addMembers(body: Record<string, never>): AddMembersResponse {
    const incoming = ((body as { members?: OrgMember[] }).members ?? []).map((m) => ({
      ...m,
      id: hex(12),
    }))
    // Insert only once the job is polled, so a caller that lists the
    // memberbase without waiting sees the pre-insert state — which is exactly
    // the race this reproduces.
    if (this.opts.asyncAddMembers) {
      const jobId = `job_${hex(8)}`
      this.jobs.set(jobId, {
        jobId,
        status: "completed",
        type: "org_members",
        result: { added: incoming.length, total: incoming.length, progress: 100 },
      })
      const insert = () => this.members.push(...incoming)
      // The insert lands when the job is first polled.
      const original = this.jobs.get(jobId)!
      this.jobs.set(jobId, new Proxy(original, {
        get: (t, k) => {
          if (k === "status") insert()
          return t[k as keyof JobStatusResponse]
        },
      }) as JobStatusResponse)
      return { added: 0, jobId }
    }
    this.members.push(...incoming)
    return { added: incoming.length }
  }

  private listMembers(url: URL): OrganizationMembersResponse {
    const page = Number(url.searchParams.get("page") ?? "1")
    const lastPage = Math.max(1, Math.ceil(this.members.length / MEMBER_PAGE_SIZE))
    const start = (page - 1) * MEMBER_PAGE_SIZE
    return {
      members: this.members.slice(start, start + MEMBER_PAGE_SIZE),
      pagination: {
        totalItems: this.members.length,
        currentPage: page,
        previousPage: page > 1 ? page - 1 : null,
        nextPage: page < lastPage ? page + 1 : null,
        lastPage,
      },
    }
  }

  private createProcess(body: Record<string, never>): { processId: string } {
    const req = body as unknown as {
      startDate?: string
      endDate?: string
      census?: { memberIds?: string[]; weighted?: boolean }
      questions: Array<{
        title: unknown
        choices?: Array<{ title: unknown; value: number }>
        secretUntilTheEnd?: boolean
        metadata?: Record<string, unknown>
      }>
    }

    // The real backend rejects a weighted census here; this platform must never
    // send one, so make the fake enforce it too.
    if (req.census?.weighted) throw new HttpError(400, "weighted censuses are not permitted")

    const id = hex(12)
    this.processes.set(id, {
      id,
      chainId: "vocdoni-stage-12",
      published: false,
      startDate: req.startDate ?? new Date().toISOString(),
      endDate: req.endDate ?? new Date(Date.now() + 14 * 86_400_000).toISOString(),
      censusSize: req.census?.memberIds?.length ?? 0,
      memberIds: req.census?.memberIds ?? [],
      questions: req.questions.map((q) => ({
        id: hex(12),
        upstreamId: hex(32),
        title: q.title,
        choices: q.choices ?? [],
        secretUntilTheEnd: q.secretUntilTheEnd ?? false,
        metadata: q.metadata,
        encryptionKeysAfter: this.opts.encryptionKeysAfter,
        reads: 0,
      })),
      tally: new Map(),
    })
    return { processId: id }
  }

  private publish(id: string): { jobId: string } {
    const proc = this.mustProcess(id)
    const jobId = `job_${hex(8)}`
    proc.published = true
    for (const q of proc.questions) proc.tally.set(q.upstreamId, q.choices.map(() => 0))
    this.jobs.set(jobId, {
      jobId,
      status: "completed",
      type: "publish_process",
      result: { address: `0x${hex(20)}`, status: "READY" },
    })
    return { jobId }
  }

  private getProcess(id: string): VotingProcessResponse {
    const proc = this.mustProcess(id)
    return {
      id: proc.id,
      orgAddress: "abc123",
      chainId: proc.chainId,
      published: proc.published,
      startDate: proc.startDate,
      endDate: proc.endDate,
      title: { default: "Fake process" },
      census: { size: proc.censusSize, authFields: ["memberNumber"], twoFaFields: ["email"] },
      questions: proc.questions.map((q) => ({
        id: q.id,
        parentProcessId: proc.id,
        upstreamId: proc.published ? q.upstreamId : undefined,
        title: q.title as Record<string, string>,
        choices: q.choices as never,
        ballotProtocol: {
          costExponent: 1,
          costFromWeight: false,
          maxCount: 1,
          maxTotalCost: 0,
          maxValue: Math.max(0, q.choices.length - 1),
          maxVoteOverwrites: 0,
          uniqueValues: false,
        },
        type: "singlechoice",
        secretUntilTheEnd: q.secretUntilTheEnd,
        // The wire form. @vocdoni/api-client rewrites this to "ONGOING" before
        // lib/vocdoni/live.ts ever sees it — which is the whole point.
        status: proc.published ? ("READY" as never) : ("UPCOMING" as never),
        metadata: q.metadata,
      })),
    } as VotingProcessResponse
  }

  private getQuestion(processId: string, questionId: string): PublicQuestionResponse {
    const proc = this.mustProcess(processId)
    // Keyed on the question's OWN id. Handing this route an upstreamId — the
    // on-chain election id — is a 404, exactly as the real backend answers.
    const q = proc.questions.find((x) => x.id === questionId)
    if (!q) {
      throw new HttpError(
        404,
        `no question ${questionId} in process ${processId}` +
          (proc.questions.some((x) => x.upstreamId === questionId)
            ? " (that is the on-chain upstreamId, not the question id)"
            : "")
      )
    }

    q.reads++
    const keysPublished = q.reads > q.encryptionKeysAfter
    return {
      id: q.id,
      parentProcessId: proc.id,
      upstreamId: q.upstreamId,
      title: q.title as Record<string, string>,
      choices: q.choices as never,
      secretUntilTheEnd: q.secretUntilTheEnd,
      status: proc.published ? ("READY" as never) : ("UPCOMING" as never),
      // Absent — not empty — until the keykeepers publish.
      encryptionKeys:
        q.secretUntilTheEnd && keysPublished
          ? [{ index: 0, key: toHex(this.encryptionKeyPair.publicKey) }]
          : undefined,
    }
  }

  private getResults(processId: string): VotingProcessResultsResponse {
    const proc = this.mustProcess(processId)
    return {
      id: proc.id,
      questions: proc.questions.map((q) => {
        const row = proc.tally.get(q.upstreamId) ?? []
        const voteCount = row.reduce((a, b) => a + b, 0)
        return {
          questionId: q.id,
          upstreamId: q.upstreamId,
          voteCount,
          finalResults: false,
          // Sealed elections report no matrix at all until the tally is out.
          results: q.secretUntilTheEnd || voteCount === 0 ? undefined : [row.map(String)],
        }
      }),
    }
  }

  private authStep0(processId: string, body: Record<string, never>): AuthResponse {
    this.mustProcess(processId)
    const { memberNumber } = body as unknown as { memberNumber?: string }
    if (!memberNumber) throw new HttpError(400, "memberNumber is required")
    const token = `csp_${hex(8)}`
    // Unverified: a 2FA census requires the OTP before this token can sign.
    this.sessions.set(token, { token, memberNumber, verified: false })
    return { authToken: token }
  }

  private authStep1(body: Record<string, never>): AuthResponse {
    const { authToken, authData } = body as unknown as { authToken?: string; authData?: string[] }
    const session = authToken ? this.sessions.get(authToken) : undefined
    if (!session) throw new HttpError(401, "unknown auth token")
    if (authData?.[0] !== this.opts.otp) throw new HttpError(401, "invalid or expired code")
    session.verified = true
    return { authToken: session.token }
  }

  private check(processId: string, body: Record<string, never>): ProcessCheckResponse {
    const proc = this.mustProcess(processId)
    const { authToken } = body as unknown as { authToken?: string }
    const session = authToken ? this.sessions.get(authToken) : undefined
    if (!session) return { belongsToProcess: false, questions: [] }
    return {
      belongsToProcess: true,
      weight: "01",
      questions: proc.questions.map((q) => ({
        questionId: q.id,
        upstreamId: q.upstreamId,
        canVote: proc.published,
        hasVoted: this.signed.has(`${q.upstreamId}:${session.memberNumber}`),
      })),
    }
  }

  private sign(body: Record<string, never>): AuthResponse {
    const { authToken, electionId, payload } = body as unknown as {
      authToken?: string
      electionId?: string
      payload?: string
    }
    const session = authToken ? this.sessions.get(authToken) : undefined
    if (!session) throw new HttpError(401, "unknown auth token")
    if (!session.verified) throw new HttpError(401, "auth token has not been confirmed")
    if (!electionId) throw new HttpError(400, "electionId is required")
    if (!payload) throw new HttpError(400, "payload (the address to sign) is required")

    // One signature per member per election. This is the CSP half of the
    // 1-person-1-vote guarantee, independent of our database constraint.
    const key = `${electionId}:${session.memberNumber}`
    if (this.signed.has(key)) {
      throw new HttpError(409, "this member has already been signed for this election")
    }
    this.signed.add(key)

    return { authToken: session.token, signature: hex(65), weight: "01" }
  }

  private relayVote(body: Record<string, never>): { jobId: string } {
    const { txPayload } = body as unknown as { txPayload?: string }
    if (!txPayload) throw new HttpError(400, "txPayload is required")
    if (!/^[0-9a-f]+$/i.test(txPayload)) throw new HttpError(400, "txPayload must be hex")

    const jobId = `job_${hex(8)}`
    this.jobs.set(jobId, {
      jobId,
      status: "completed",
      type: "relay_vote",
      result: { voteID: hex(32), nullifier: hex(32) },
    })
    // Count the ballot so getResults has something to report. Which choice it
    // was is unknowable here — it is sealed — so credit choice 0's bucket only
    // for unsealed elections.
    for (const proc of this.processes.values()) {
      for (const q of proc.questions) {
        if (!q.secretUntilTheEnd) {
          const row = proc.tally.get(q.upstreamId)
          if (row) row[0] = (row[0] ?? 0) + 1
        }
      }
    }
    return { jobId }
  }

  private mustProcess(id: string): Process {
    const proc = this.processes.get(id)
    if (!proc) throw new HttpError(404, `unknown process ${id}`)
    return proc
  }
}

class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}
