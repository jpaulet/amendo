// NextAuth.js configuration for Democracy Project
// Uses credentials provider for now, will add OAuth later

import type { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // TODO: Replace with real DB lookup via Prisma
        if (!credentials?.email || !credentials?.password) return null

        // Mock user for development
        return {
          id: "user-1",
          name: "John Citizen",
          email: credentials.email,
          image: null,
          tier: "basic" as const,
          votePower: 1,
          xp: 150,
          level: 3,
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.tier = (user as any).tier
        token.votePower = (user as any).votePower
        token.xp = (user as any).xp
        token.level = (user as any).level
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub
        ;(session.user as any).tier = token.tier
        ;(session.user as any).votePower = token.votePower
        ;(session.user as any).xp = token.xp
        ;(session.user as any).level = token.level
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
    signUp: "/auth/signup",
    error: "/auth/error",
  },
  secret: process.env.NEXTAUTH_SECRET || "democracy-project-dev-secret-change-in-production",
}
