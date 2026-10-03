"use client"

// The citizen's verification journey.
//
// What is submitted here is a document TYPE and a reference. The reference is
// hashed server-side the moment it arrives and is never stored, logged or
// returned — its only use is making sure one human cannot hold two verified
// accounts. The page says so, because asking someone for an identity document
// without explaining what happens to it is how you lose their trust.

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  AlertTriangle, CheckCircle2, Clock, Loader2, Lock, ShieldCheck, XCircle,
} from "lucide-react"

interface VerificationState {
  tier: string
  emailVerified: boolean
  isVerified: boolean
  canSubmit: boolean
  latest: {
    id: string
    status: "PENDING" | "APPROVED" | "REJECTED" | "WITHDRAWN"
    documentType: string
    rejectionReason: string | null
    createdAt: string
    reviewedAt: string | null
  } | null
  provider: { name: string; isAutomatic: boolean }
}

const DOCUMENT_TYPES = [
  { value: "DNI", label: "DNI" },
  { value: "NIE", label: "NIE" },
  { value: "PASSPORT", label: "Pasaporte" },
]

export function VerifyIdentity() {
  const { status: authStatus, update } = useSession()
  const [state, setState] = useState<VerificationState | null>(null)
  const [documentType, setDocumentType] = useState("DNI")
  const [documentReference, setDocumentReference] = useState("")
  const [note, setNote] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/identity/verify", { cache: "no-store" })
      if (res.ok) setState(await res.json())
    } catch {
      /* the page renders a signed-out state below */
    }
  }, [])

  useEffect(() => {
    if (authStatus === "authenticated") void load()
  }, [authStatus, load])

  // A tier change is invisible to the client until the JWT is refreshed. The
  // refresh path already existed and had no callers; this is its caller.
  useEffect(() => {
    if (state?.isVerified) void update()
  }, [state?.isVerified, update])

  async function submit() {
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch("/api/identity/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentType,
          documentReference: documentReference.trim(),
          note: note.trim() || undefined,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error ?? "Your submission could not be sent.")
      // Never keep the reference in memory once it has been sent.
      setDocumentReference("")
      setNote("")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSubmitting(false)
    }
  }

  if (authStatus === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (authStatus !== "authenticated") {
    return (
      <Shell>
        <Card>
          <CardContent className="space-y-3 pt-6 text-sm">
            <p>You need an account before you can verify your identity.</p>
            <Button asChild>
              <Link href="/sign-in?callbackUrl=/verify">Sign in</Link>
            </Button>
          </CardContent>
        </Card>
      </Shell>
    )
  }

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <Shell>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Your status
            <Badge variant={state.isVerified ? "default" : "secondary"}>{state.tier}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          {state.isVerified ? (
            <p className="flex items-start gap-2 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Your identity is verified. An administrator enrols verified citizens in the census
                at the start of each voting season — once enrolled, the binding ballot appears on
                every open proposal.
              </span>
            </p>
          ) : (
            <p>
              Signalling, proposing, commenting and supporting are open to every account. The
              binding constitutional vote is not: it requires a verified identity, because one
              person must mean one vote.
            </p>
          )}

          {!state.emailVerified && (
            <p className="flex items-start gap-2 text-amber-700 dark:text-amber-400">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Confirm your email address first — check your inbox for the link.</span>
            </p>
          )}
        </CardContent>
      </Card>

      {state.latest && <LatestSubmission latest={state.latest} />}

      {state.canSubmit && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Submit your identity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs leading-relaxed">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p>
                Your document number is <strong>not stored</strong>. It is converted into a
                one-way fingerprint the moment it reaches the server, used only to check that the
                same person does not hold two verified accounts. Nobody — including
                administrators — can read it back. The reviewer sees your name, your email and the
                document type, nothing more.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="documentType">Document type</Label>
                <select
                  id="documentType"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {DOCUMENT_TYPES.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="documentReference">Document number</Label>
                <Input
                  id="documentReference"
                  value={documentReference}
                  onChange={(e) => setDocumentReference(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="12345678A"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="note">Anything the reviewer should know (optional)</Label>
              <Textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                className="min-h-[70px]"
              />
            </div>

            {error && (
              <p className="flex items-start gap-2 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}

            <Button
              onClick={submit}
              disabled={submitting || documentReference.trim().length < 5}
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              Submit for review
            </Button>

            <p className="text-xs text-muted-foreground">
              {state.provider.isAutomatic
                ? "Your document is checked automatically against the identity provider."
                : "A human administrator reviews each submission. You will see the outcome on this page."}
            </p>
          </CardContent>
        </Card>
      )}
    </Shell>
  )
}

function LatestSubmission({ latest }: { latest: NonNullable<VerificationState["latest"]> }) {
  const tone = {
    PENDING: { icon: Clock, className: "text-amber-700 dark:text-amber-400", label: "Awaiting review" },
    APPROVED: { icon: CheckCircle2, className: "text-emerald-700 dark:text-emerald-400", label: "Approved" },
    REJECTED: { icon: XCircle, className: "text-destructive", label: "Rejected" },
    WITHDRAWN: { icon: XCircle, className: "text-muted-foreground", label: "Withdrawn" },
  }[latest.status]
  const Icon = tone.icon

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className={`h-4 w-4 ${tone.className}`} />
          {tone.label}
          <Badge variant="outline">{latest.documentType}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        <p>Submitted {new Date(latest.createdAt).toLocaleString()}.</p>
        {latest.status === "REJECTED" && latest.rejectionReason && (
          <p className="text-destructive">
            Reason: {latest.rejectionReason} — you can correct it and submit again.
          </p>
        )}
        {latest.status === "PENDING" && (
          <p>You can only have one submission in review at a time.</p>
        )}
      </CardContent>
    </Card>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto max-w-2xl space-y-6 px-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Verify your identity</h1>
          <p className="text-sm text-muted-foreground">
            Required only for the binding constitutional vote.
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}
