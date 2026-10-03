// Server-side identity. The ONLY sanctioned way for a route handler to learn
// who is calling.
//
// Routes previously read `request.headers.get("x-user-id")`, which any client
// could set to any value — a complete authentication bypass. Nothing here
// reads request headers; identity comes from the signed NextAuth session
// cookie, which a client cannot forge without the server secret.

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export interface SessionUser {
  id: string
  email: string
  name: string | null
  tier: string
  isAdmin: boolean
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions)
  const user = session?.user as unknown as Record<string, unknown> | undefined
  if (!user?.id) return null
  return {
    id: String(user.id),
    email: String(user.email ?? ""),
    name: (user.name as string | null) ?? null,
    tier: String(user.tier ?? "MEMBER"),
    isAdmin: Boolean(user.isAdmin),
  }
}

/** Throws a 401-shaped error when unauthenticated. */
export class UnauthorizedError extends Error {
  readonly status = 401
  constructor(message = "Authentication required") {
    super(message)
    this.name = "UnauthorizedError"
  }
}

export class ForbiddenError extends Error {
  readonly status = 403
  constructor(message = "Not permitted") {
    super(message)
    this.name = "ForbiddenError"
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) throw new UnauthorizedError()
  return user
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser()
  if (!user.isAdmin) throw new ForbiddenError("Administrator access required")
  return user
}
