// NextAuth.js configuration for Democracy Project.
//
// Credentials are checked against the database with bcrypt. The previous
// implementation accepted ANY email/password pair and returned a hard-coded
// user — combined with routes that trusted an `x-user-id` request header, that
// let any caller act as any citizen. Both are fixed: identity now comes from a
// signed session cookie and nothing else.

import type { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

/** Fail fast rather than boot with a guessable signing key. */
function requireSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("NEXTAUTH_SECRET must be set in production")
    }
    return "development-only-insecure-secret"
  }
  return secret
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
        })

        // Same failure for "no such user" and "wrong password", and a bcrypt
        // comparison in both cases, so response timing does not disclose
        // whether an address is registered.
        const hash = user?.passwordHash ?? "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinva"
        const ok = await bcrypt.compare(credentials.password, hash)
        if (!user || !ok) return null

        if (user.isBanned) return null
        if (!user.emailVerified) return null

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date(), loginCount: { increment: 1 } },
        })

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          tier: user.tier,
          xp: user.xp,
          level: user.level,
          isAdmin: user.isAdmin,
        } as never
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        const u = user as unknown as Record<string, unknown>
        token.tier = u.tier
        token.xp = u.xp
        token.level = u.level
        token.isAdmin = u.isAdmin
      } else if (trigger === "update" && token.sub) {
        // Re-read on explicit session refresh so a tier upgrade (e.g. eID
        // verification) takes effect without forcing a re-login.
        const fresh = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { tier: true, xp: true, level: true, isAdmin: true, isBanned: true },
        })
        if (fresh && !fresh.isBanned) {
          token.tier = fresh.tier
          token.xp = fresh.xp
          token.level = fresh.level
          token.isAdmin = fresh.isAdmin
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        const u = session.user as unknown as Record<string, unknown>
        u.id = token.sub
        u.tier = token.tier
        u.xp = token.xp
        u.level = token.level
        u.isAdmin = token.isAdmin
        // Vote weight is not a session value. It is always 1.
        u.votePower = 1
      }
      return session
    },
  },
  pages: {
    signIn: "/sign-in",
    error: "/sign-in",
  },
  secret: requireSecret(),
}
