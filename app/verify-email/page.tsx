"use client"

// Landing page for the link in the verification email. `lib/mail.ts` sends
// people to /verify-email?token=… ; until now that route did not exist, so
// every new account dead-ended on a 404 and could never sign in (sign-in
// refuses accounts with no `emailVerified` timestamp).

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, CheckCircle2, XCircle, Loader2 } from "lucide-react"

type State = { kind: "working" } | { kind: "ok" } | { kind: "error"; message: string }

function VerifyEmailInner() {
  const token = useSearchParams().get("token")
  const [state, setState] = useState<State>({ kind: "working" })

  useEffect(() => {
    if (!token) {
      setState({ kind: "error", message: "This link is missing its verification code. Please use the link exactly as it appears in your email." })
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        })
        const data = await res.json().catch(() => ({}))
        if (cancelled) return
        if (res.ok) setState({ kind: "ok" })
        else setState({ kind: "error", message: data.error ?? "We could not verify this link." })
      } catch {
        if (!cancelled) setState({ kind: "error", message: "We could not reach the server. Please try again." })
      }
    })()
    return () => { cancelled = true }
  }, [token])

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-none bg-foreground flex items-center justify-center">
              <Shield className="h-5 w-5 text-background" />
            </div>
            <span className="font-heading font-bold text-xl">Democracy Project</span>
          </Link>
        </div>

        <Card className="border-border/50">
          <CardHeader className="text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
              Email verification
            </p>
            <CardTitle className="font-heading text-2xl">
              {state.kind === "working" && "Verifying your email"}
              {state.kind === "ok" && "Email verified"}
              {state.kind === "error" && "We could not verify this link"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 text-center">
            {state.kind === "working" && (
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-muted-foreground" />
            )}

            {state.kind === "ok" && (
              <>
                <CheckCircle2 className="mx-auto h-10 w-10 text-brand-green" />
                <p className="text-sm text-muted-foreground">
                  Your account is active. You can now sign in and start participating.
                </p>
                <Button asChild className="w-full bg-foreground text-background hover:bg-foreground/90">
                  <Link href="/sign-in">Sign in</Link>
                </Button>
              </>
            )}

            {state.kind === "error" && (
              <>
                <XCircle className="mx-auto h-10 w-10 text-destructive" />
                <p role="alert" className="text-sm text-muted-foreground">{state.message}</p>
                <p className="text-xs text-muted-foreground">
                  Verification links expire after 24 hours. If yours has expired, sign up again with the
                  same address to receive a fresh one.
                </p>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/sign-up">Back to sign up</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailInner />
    </Suspense>
  )
}
