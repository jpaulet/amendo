"use client"

// The binding seasonal ballot for a proposal.
//
// This is NOT the thumbs-up/down support signal that appears at the top of a
// proposal — that one is an opinion counter anybody with an account can move.
// This is the constitutional vote: restricted to citizens whose identity has
// been verified against a government eID, one ballot per person, recorded
// through Vocdoni.
//
// The component is deliberately explicit about which mode it is running in.
// If the platform has no Vocdoni credentials configured it says so in plain
// words rather than presenting simulated numbers as if they were on-chain
// results — a democracy tool that quietly fakes its tallies is worse than one
// that admits it is a demo.

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  Gavel, ShieldCheck, Loader2, CheckCircle2, AlertTriangle, Lock, FlaskConical,
} from "lucide-react"

interface VoterState {
  hasElection: boolean
  open?: boolean
  canVote?: boolean
  hasVoted?: boolean
  receipt?: string | null
  reason?: string | null
  mode?: "LIVE" | "SIMULATED"
  live?: boolean
  notice?: string
}

interface Results {
  totalVotes: number
  tallyAvailable: boolean
  choices: { value: number; title: string; votes: number }[]
}

type Step = "idle" | "choosing" | "awaiting-code" | "casting" | "done"

const CHOICES = [
  { value: 0, label: "Accept", hint: "Adopt this proposal into the constitution" },
  { value: 1, label: "Reject", hint: "Leave the constitution unchanged" },
]

export function BindingBallot({ proposalId }: { proposalId: string }) {
  const [voter, setVoter] = useState<VoterState | null>(null)
  const [results, setResults] = useState<Results | null>(null)
  const [step, setStep] = useState<Step>("idle")
  const [choice, setChoice] = useState<number | null>(null)
  const [code, setCode] = useState("")
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/vocdoni/elections/${proposalId}`, { cache: "no-store" })
      if (!res.ok) return
      const data = await res.json()
      setVoter(data.voter ?? { hasElection: false })
      setResults(data.results ?? null)
    } catch {
      /* leave the panel hidden rather than showing a broken ballot */
    }
  }, [proposalId])

  useEffect(() => { void load() }, [load])

  const post = async (path: string, body: unknown) => {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.")
    return data
  }

  const beginVote = async (value: number) => {
    setBusy(true); setError(null); setChoice(value)
    try {
      const data = await post("/api/vocdoni/vote/start", { proposalId })
      if (data.challengeSent) {
        setSentTo(data.sentTo ?? null)
        setStep("awaiting-code")
      } else {
        await finish(value)
      }
    } catch (e) {
      setError((e as Error).message); setChoice(null)
    } finally { setBusy(false) }
  }

  const submitCode = async () => {
    setBusy(true); setError(null)
    try {
      await post("/api/vocdoni/vote/confirm", { proposalId, code: code.trim() })
      await finish(choice!)
    } catch (e) {
      setError((e as Error).message)
    } finally { setBusy(false) }
  }

  const finish = async (value: number) => {
    setStep("casting")
    try {
      await post("/api/vocdoni/vote/cast", { proposalId, choice: value })
      setStep("done")
      await load()
    } catch (e) {
      setError((e as Error).message); setStep("idle")
    }
  }

  // No seasonal vote has been opened for this proposal — say nothing.
  if (!voter || !voter.hasElection) return null

  const simulated = voter.mode === "SIMULATED"

  return (
    <Card className="border-border/60">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-heading text-base flex items-center gap-2">
            <Gavel className="h-4 w-4" />
            Seasonal vote
          </CardTitle>
          {voter.open ? (
            <Badge variant="outline" className="text-[10px] border-brand-green/40 text-brand-green">
              Open
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[10px]">Closed</Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Binding constitutional ballot. One verified citizen, one vote.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {simulated && (
          <div className="flex gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5">
            <FlaskConical className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            {/* `notice` already leads with "Demonstration mode." — render it
                verbatim rather than prefixing a second copy of the label. */}
            <p className="text-[11px] leading-relaxed text-amber-900 dark:text-amber-200">
              {voter.notice ??
                "Demonstration mode. Ballots are stored in this platform's database only and carry no blockchain proof."}
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="flex gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        {/* ── your ballot ── */}
        {voter.hasVoted ? (
          <div className="space-y-2 rounded-md border border-brand-green/40 bg-brand-green/5 p-3">
            <p className="flex items-center gap-2 text-sm font-medium text-brand-green">
              <CheckCircle2 className="h-4 w-4" /> Your ballot is recorded
            </p>
            <p className="text-[11px] text-muted-foreground">
              Your choice is secret. This receipt proves your ballot was counted:
            </p>
            <code className="block break-all rounded bg-muted px-2 py-1 font-mono text-[10px]">
              {voter.receipt ?? "—"}
            </code>
          </div>
        ) : step === "awaiting-code" ? (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="otp" className="text-xs">Confirmation code</Label>
              <p className="text-[11px] text-muted-foreground">
                We emailed a code{sentTo ? ` to ${sentTo}` : ""}. Enter it to sign your ballot.
              </p>
              <Input
                id="otp" value={code} inputMode="numeric" autoComplete="one-time-code"
                placeholder="123456" onChange={(e) => setCode(e.target.value)}
                className="font-mono tracking-widest"
              />
            </div>
            <Button
              className="w-full bg-foreground text-background hover:bg-foreground/90"
              disabled={busy || code.trim().length < 4}
              onClick={submitCode}
            >
              {busy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Verifying…</> : "Confirm and cast"}
            </Button>
          </div>
        ) : step === "casting" ? (
          <p className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Casting your ballot…
          </p>
        ) : voter.canVote ? (
          <div className="space-y-2">
            {CHOICES.map((c) => (
              <Button
                key={c.value} variant="outline" disabled={busy}
                onClick={() => beginVote(c.value)}
                className="h-auto w-full flex-col items-start gap-0.5 py-2.5 text-left"
              >
                <span className="font-medium">{c.label}</span>
                <span className="text-[11px] font-normal text-muted-foreground">{c.hint}</span>
              </Button>
            ))}
          </div>
        ) : (
          <BallotBlocked reason={voter.reason} open={voter.open} />
        )}

        {/* ── tally ── */}
        {results && (
          <div className="space-y-2 border-t border-border/60 pt-3">
            {results.tallyAvailable ? (
              <>
                {results.choices.map((c) => {
                  const pct = results.totalVotes ? (c.votes / results.totalVotes) * 100 : 0
                  return (
                    <div key={c.value} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span>{c.title}</span>
                        <span className="text-muted-foreground">
                          {c.votes.toLocaleString()} · {pct.toFixed(0)}%
                        </span>
                      </div>
                      <Progress value={pct} className="h-1.5" />
                    </div>
                  )
                })}
                <p className="pt-1 text-[10px] text-muted-foreground">
                  {results.totalVotes.toLocaleString()} {results.totalVotes === 1 ? "ballot" : "ballots"} cast
                </p>
              </>
            ) : (
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Lock className="h-3 w-3" />
                Results are sealed until voting closes.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function BallotBlocked({ reason, open }: { reason?: string | null; open?: boolean }) {
  if (reason === "SIGN_IN") {
    return (
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">Sign in to see whether you may vote on this proposal.</p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/sign-in">Sign in</Link>
        </Button>
      </div>
    )
  }
  if (reason === "NEEDS_VERIFICATION") {
    return (
      <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3">
        <p className="flex items-center gap-2 text-sm font-medium">
          <ShieldCheck className="h-4 w-4" /> Verification required
        </p>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Binding votes change the constitution, so only citizens who have verified their identity
          with a government eID can cast one. You can still support, debate and propose without it.
        </p>
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href="/verify">Verify my identity</Link>
        </Button>
      </div>
    )
  }
  if (reason === "CLOSED" || open === false) {
    return <p className="text-xs text-muted-foreground">Voting on this proposal has closed.</p>
  }
  return <p className="text-xs text-muted-foreground">You cannot vote on this proposal right now.</p>
}
