import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"

// POST /api/auth/forgot-password — Request password reset
export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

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
    console.error("[ForgotPassword] Error:", error)
    return NextResponse.json({ error: "Request failed" }, { status: 500 })
  }
}
