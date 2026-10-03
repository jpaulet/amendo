"use client"

// Mounts NextAuth's session context. Without this, `useSession()` cannot read
// the signed session cookie and the whole app falls back to a client-side
// pretend identity — which is exactly what it used to do.

import { SessionProvider } from "next-auth/react"
import type { ReactNode } from "react"

export function NextAuthProvider({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>
}
