"use client"

// The operator console's client half.
//
// Three jobs, in the order an administrator actually does them:
//
//   1. Check which mode voting is running in — LIVE or a labelled demo.
//   2. Approve identity verifications, which is what makes citizens eligible.
//   3. Sync the census, then open a ballot on a proposal.
//
// Every action here calls an endpoint that re-checks `requireAdmin()` on the
// server. Nothing is trusted because this component rendered.

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  AlertTriangle, CheckCircle2, FlaskConical, Gavel, Loader2, RefreshCw,
  ShieldCheck, Users, XCircle,
} from "lucide-react"

interface VotingStatus {
  mode: "LIVE" | "SIMULATED"
  live: boolean
  misconfigured: boolean
  environment: string | null
  apiUrl: string | null
  notice: string
}

interface PendingVerification {
  id: string
  documentType: string
  note: string | null
  createdAt: string
  user: { id: string; name: string | null; email: string; tier: string; createdAt: string }
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Request failed (${res.status})`)
  return data as T
}

export function AdminConsole() {
  const [status, setStatus] = useState<VotingStatus | null>(null)
  const [pending, setPending] = useState<PendingVerification[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [s, q] = await Promise.all([
        api<VotingStatus>("/api/vocdoni/status"),
        api<{ pending: PendingVerification[] }>("/api/identity/review"),
      ])
      setStatus(s)
      setPending(q.pending)
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Could not load" })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function run(key: string, fn: () => Promise<string>) {
    setBusy(key)
    setMessage(null)
    try {
      setMessage({ kind: "ok", text: await fn() })
      await load()
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Something went wrong" })
    } finally {
      setBusy(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto max-w-4xl space-y-6 px-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Administration</h1>
          <p className="text-sm text-muted-foreground">
            Operate elections, the voting census and identity verification.
          </p>
        </div>

        {message && (
          <div
            className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${
              message.kind === "ok"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
                : "border-destructive/40 bg-destructive/10 text-destructive"
            }`}
          >
            {message.kind === "ok" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <VotingModeCard status={status} />

        <VerificationQueue
          pending={pending}
          busy={busy}
          onDecide={(id, decision, reason) =>
            run(`verify-${id}`, async () => {
              await api("/api/identity/review", {
                method: "POST",
                body: JSON.stringify(
                  decision === "APPROVE"
                    ? { decision, verificationId: id }
                    : { decision, verificationId: id, reason }
                ),
              })
              return decision === "APPROVE"
                ? "Citizen verified. Run a census sync to enrol them for voting."
                : "Verification rejected."
            })
          }
        />

        <CensusCard
          busy={busy === "census"}
          onSync={() =>
            run("census", async () => {
              const r = await api<{ synced: number; alreadyMembers: number; mode: string }>(
                "/api/vocdoni/census/sync",
                { method: "POST" }
              )
              return `Enrolled ${r.synced} new citizen${r.synced === 1 ? "" : "s"} (${r.alreadyMembers} already in the census, mode ${r.mode}).`
            })
          }
        />

        <OpenElectionCard
          busy={busy === "election"}
          onOpen={(proposalId, endDate) =>
            run("election", async () => {
              const r = await api<{ status: string; censusSize: number; mode: string; error?: string }>(
                "/api/vocdoni/elections",
                {
                  method: "POST",
                  body: JSON.stringify({
                    proposalId,
                    ...(endDate ? { endDate: new Date(endDate).toISOString() } : {}),
                  }),
                }
              )
              if (r.error) throw new Error(r.error)
              return `Election ${r.status} in ${r.mode} mode, census of ${r.censusSize}.`
            })
          }
        />
      </div>
    </div>
  )
}

function VotingModeCard({ status }: { status: VotingStatus | null }) {
  if (!status) return null
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          {status.live ? (
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          ) : (
            <FlaskConical className="h-4 w-4 text-amber-600" />
          )}
          Voting mode
          <Badge variant={status.live ? "default" : "secondary"}>{status.mode}</Badge>
          {status.environment && <Badge variant="outline">{status.environment}</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        <p>{status.notice}</p>
        {status.misconfigured && (
          <p className="font-medium text-destructive">
            Partial Vocdoni configuration detected. Some credentials are set and some are not, so
            voting has fallen back to demonstration mode.
          </p>
        )}
        {status.apiUrl && <p className="font-mono text-xs">{status.apiUrl}</p>}
      </CardContent>
    </Card>
  )
}

function VerificationQueue({
  pending,
  busy,
  onDecide,
}: {
  pending: PendingVerification[]
  busy: string | null
  onDecide: (id: string, decision: "APPROVE" | "REJECT", reason: string) => void
}) {
  const [reasons, setReasons] = useState<Record<string, string>>({})

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Identity verification
          <Badge variant={pending.length ? "default" : "secondary"}>{pending.length} pending</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Approving raises a citizen to <strong>Verified</strong>, which makes them eligible for the
          binding vote. It does not enrol them — run a census sync afterwards.
        </p>

        {pending.length === 0 && (
          <p className="text-sm text-muted-foreground">Nothing awaiting review.</p>
        )}

        {pending.map((v) => (
          <div key={v.id} className="space-y-2 rounded-lg border p-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">{v.user.name ?? "Unnamed citizen"}</span>
              <span className="text-muted-foreground">{v.user.email}</span>
              <Badge variant="outline">{v.user.tier}</Badge>
              <Badge variant="secondary">{v.documentType}</Badge>
              <span className="text-xs text-muted-foreground">
                submitted {new Date(v.createdAt).toLocaleDateString()}
              </span>
            </div>

            {v.note && <p className="text-sm text-muted-foreground">&ldquo;{v.note}&rdquo;</p>}

            <div className="flex flex-col gap-2 sm:flex-row">
              <Textarea
                placeholder="Reason, required to reject"
                className="min-h-[38px] flex-1 text-sm"
                value={reasons[v.id] ?? ""}
                onChange={(e) => setReasons((r) => ({ ...r, [v.id]: e.target.value }))}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  disabled={busy === `verify-${v.id}`}
                  onClick={() => onDecide(v.id, "APPROVE", "")}
                >
                  {busy === `verify-${v.id}` ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy === `verify-${v.id}` || (reasons[v.id]?.trim().length ?? 0) < 3}
                  onClick={() => onDecide(v.id, "REJECT", reasons[v.id] ?? "")}
                  title="A rejection needs a reason the citizen can act on"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function CensusCard({ busy, onSync }: { busy: boolean; onSync: () => void }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="h-4 w-4 text-primary" />
          Voting census
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Enrols every verified citizen who is not yet a census member, under a pseudonymous member
          number. Idempotent — safe to run repeatedly.
        </p>
        <Button onClick={onSync} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Sync census
        </Button>
      </CardContent>
    </Card>
  )
}

function OpenElectionCard({
  busy,
  onOpen,
}: {
  busy: boolean
  onOpen: (proposalId: string, endDate: string) => void
}) {
  const [proposalId, setProposalId] = useState("")
  const [endDate, setEndDate] = useState("")

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Gavel className="h-4 w-4 text-primary" />
          Open a binding ballot
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Creates and publishes the voting process for a proposal. The ballot only appears on the
          proposal page once this exists. Defaults to a 14-day window.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="proposalId">Proposal id</Label>
            <Input
              id="proposalId"
              value={proposalId}
              onChange={(e) => setProposalId(e.target.value)}
              placeholder="clx…"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="endDate">Closes (optional)</Label>
            <Input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
        <Button onClick={() => onOpen(proposalId.trim(), endDate)} disabled={busy || !proposalId.trim()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gavel className="h-4 w-4" />}
          Open ballot
        </Button>
      </CardContent>
    </Card>
  )
}
