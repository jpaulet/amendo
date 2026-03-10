"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useAdmin, type ImpersonateRole } from "./admin-provider"

// Identity tiers match PRD: L0-L4
// Vote weight is ALWAYS 1 — 1 person = 1 vote (non-negotiable)
type UserTier = "visitor" | "member" | "citizen" | "verified" | "expert"

interface User {
  id: string
  name: string
  email: string
  tier: UserTier
  xp: number
  level: number
  isAdmin?: boolean
}

interface AuthContextType {
  user: User | null
  login: (email?: string, password?: string) => void
  logout: () => void
  upgradeTier: (tier: UserTier) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock users for each impersonation role
const impersonatedUsers: Record<Exclude<ImpersonateRole, "visitor">, User> = {
  member: {
    id: "imp-member",
    name: "Alex Member",
    email: "alex@example.com",
    tier: "member",
    xp: 350,
    level: 2,
  },
  citizen: {
    id: "imp-citizen",
    name: "Jordan Citizen",
    email: "jordan@example.com",
    tier: "citizen",
    xp: 1250,
    level: 5,
  },
  verified: {
    id: "imp-verified",
    name: "Maria Verified",
    email: "maria@example.com",
    tier: "verified",
    xp: 4200,
    level: 12,
  },
  expert: {
    id: "imp-expert",
    name: "Dr. Elena Expert",
    email: "elena@example.com",
    tier: "expert",
    xp: 9800,
    level: 22,
  },
  admin: {
    id: "imp-admin",
    name: "System Admin",
    email: "admin@democracy.org",
    tier: "expert",
    xp: 99999,
    level: 99,
    isAdmin: true,
  },
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { impersonateRole } = useAdmin()
  const [manualUser, setManualUser] = useState<User | null>(null)
  // Track whether impersonation is active (admin bar is driving the user)
  const [impersonationActive, setImpersonationActive] = useState(true)

  // Compute the effective user based on impersonation or manual login
  let user: User | null = null
  if (impersonationActive) {
    if (impersonateRole === "visitor") {
      user = null
    } else {
      user = impersonatedUsers[impersonateRole]
    }
  } else {
    user = manualUser
  }

  // When admin changes impersonation role, activate impersonation
  useEffect(() => {
    setImpersonationActive(true)
  }, [impersonateRole])

  const login = (email?: string, _password?: string) => {
    setManualUser({
      id: "1",
      name: "John Citizen",
      email: email || "john@example.com",
      tier: "member",
      xp: 1250,
      level: 5,
    })
    setImpersonationActive(false)
  }

  const logout = () => {
    setManualUser(null)
    setImpersonationActive(true)
  }

  const upgradeTier = (tier: UserTier) => {
    if (user && !impersonationActive && manualUser) {
      setManualUser({ ...manualUser, tier })
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, upgradeTier }}>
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
