import { NextRequest, NextResponse } from "next/server"
import { clientKey, rateLimit, RateLimitError } from "@/lib/rate-limit"
import crypto from "crypto"

// POST /api/auth/forgot-password — Request password reset
export async function POST(request: NextRequest) {
  try {
    // Mail amplification: this endpoint sends to any address given to it.
    rateLimit(`forgot-password:${clientKey(request)}`, { limit: 5, windowSeconds: 3600 })

    const { email: rawEmail } = await request.json()

    // Accounts are stored lowercased — match how sign-in looks them up.
    const email = typeof rawEmail === "string" ? rawEmail.toLowerCase().trim() : rawEmail

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    // Always return success to prevent email enumeration
    const successResponse = { message: "If an account with that email exists, a password reset link has been sent." }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(successResponse)
    }

    const { default: prisma } = await import("@/lib/prisma")

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json(successResponse) // Don't reveal if user exists
    }

    // Create reset token
    const token = crypto.randomBytes(32).toString("hex")
    await prisma.verificationToken.create({
      data: {
        identifier: `reset:${email}`,
        token,
        expires: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    })

    // Send reset email
    try {
      const { sendPasswordResetEmail } = await import("@/lib/mail")
      await sendPasswordResetEmail(email, token, user.name || undefined)
    } catch (mailError) {
      console.error("[ForgotPassword] Failed to send email:", mailError)
    }

    return NextResponse.json(successResponse)
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds) } },
      )
    }
    console.error("[ForgotPassword] Error:", error)
    return NextResponse.json({ error: "Request failed" }, { status: 500 })
  }
}
