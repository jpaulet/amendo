"use client"

// Identity for the client, derived from the real NextAuth session.
//
// This provider previously invented its own user: `login()` ignored the
// password entirely, set a hard-coded "John Citizen" object in React state,
// and every gated feature in the UI believed it. Sign-in was a 800ms
// setTimeout. Nothing ever reached the server.
//
// Now the single source of truth is the signed session cookie. `login()`
// delegates to NextAuth and returns whether the credentials were actually
// accepted; the UI can no longer grant itself an identity.
//
// Admin impersonation is kept — it is genuinely useful for previewing how each
// tier sees the product — but it is now cosmetic and restricted: it only
// applies to a session that is really flagged `isAdmin` in the database, and
// it never changes what the server will authorise. Every API route derives the
// caller from the session cookie via `getSessionUser()`, so impersonating
// "expert" in the browser does not grant a single extra permission.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useSession, signIn, signOut } from "next-auth/react"
import { useAdmin, type ImpersonateRole } from "./admin-provider"

// Identity tiers match PRD: L0-L4
// Vote weight is ALWAYS 1 — 1 person = 1 vote (non-negotiable)
export type UserTier = "visitor" | "member" | "citizen" | "verified" | "expert"

interface User {
  id: string
  name: string
  email: string
  tier: UserTier
  xp: number
  level: number
  isAdmin?: boolean
  /** True when this user is an admin previewing another tier, not a real account state. */
  impersonating?: boolean
}

export interface LoginResult {
  ok: boolean
  error?: string
}

interface AuthContextType {
  user: User | null
  /** Resolves once NextAuth has answered — render skeletons, not "signed out", while true. */
  loading: boolean
  login: (email: string, password: string) => Promise<LoginResult>
  logout: () => Promise<void>
  /** Re-reads tier/XP from the database (e.g. after eID verification). */
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/** DB stores tiers uppercase (`VERIFIED`); the UI has always used lowercase. */
function toClientTier(tier: unknown): UserTier {
  const t = String(tier ?? "").toLowerCase()
  return (["member", "citizen", "verified", "expert"] as const).includes(t as never)
    ? (t as UserTier)
    : "member"
}

const previewNames: Record<Exclude<ImpersonateRole, "visitor">, string> = {
  member: "Miembro (vista previa)",
  citizen: "Ciudadano (vista previa)",
  verified: "Ciudadano verificado (vista previa)",
  expert: "Experto (vista previa)",
  admin: "Administrador (vista previa)",
}

const previewXp: Record<Exclude<ImpersonateRole, "visitor">, number> = {
  member: 40,
  citizen: 180,
  verified: 620,
  expert: 1450,
  admin: 2400,
}

/** Preview personas for the demo toolbar. Cosmetic only — never sent to the server. */
const previewTiers: Record<Exclude<ImpersonateRole, "visitor">, UserTier> = {
  member: "member",
  citizen: "citizen",
  verified: "verified",
  expert: "expert",
  admin: "expert",
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status, update } = useSession()
  const { enabled: demoEnabled, previewRole } = useAdmin()

  const raw = session?.user as Record<string, unknown> | undefined

  let user: User | null = raw?.id
    ? {
        id: String(raw.id),
        name: String(raw.name ?? "Citizen"),
        email: String(raw.email ?? ""),
        tier: toClientTier(raw.tier),
        xp: Number(raw.xp ?? 0),
        level: Number(raw.level ?? 1),
        isAdmin: Boolean(raw.isAdmin),
      }
    : null

  // ── Preview personas ──────────────────────────────────────────────
  //
  // Previously this required an already-admin session, which made it useless
  // for its main purpose: seeing what a signed-out visitor gets. Now any
  // preview role can be selected, but ONLY where the demo toolbar is enabled
  // at build time (development, or an explicitly flagged demo deployment).
  //
  // This is cosmetic and client-side. Every API route derives identity from
  // the signed session cookie via lib/session.ts and cannot see this, so
  // previewing "admin" grants exactly zero server permissions — the /admin
  // console and every admin endpoint still answer 401/403 to a real visitor.
  if (demoEnabled && previewRole !== null) {
    user =
      previewRole === "visitor"
        ? null
        : {
            id: user?.id ?? "preview-user",
            name: user?.name ?? previewNames[previewRole],
            email: user?.email ?? `${previewRole}@preview.local`,
            tier: previewTiers[previewRole],
            xp: user?.xp ?? previewXp[previewRole],
            level: user?.level ?? 1,
            isAdmin: previewRole === "admin",
            impersonating: true,
          }
  }

  const login = async (email: string, password: string): Promise<LoginResult> => {
    const res = await signIn("credentials", { email, password, redirect: false })
    if (res?.ok) return { ok: true }
    return {
      ok: false,
      error:
        "We could not sign you in. Check your email and password — and make sure you have clicked the verification link we emailed you.",
    }
  }

  const logout = async () => {
    await signOut({ redirect: false })
  }

  const refresh = async () => {
    await update()
  }

  return (
    <AuthContext.Provider value={{ user, loading: status === "loading", login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
