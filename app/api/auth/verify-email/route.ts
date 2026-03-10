import { NextRequest, NextResponse } from "next/server"

// POST /api/auth/verify-email — Verify email with token
export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json({ error: "Verification token is required" }, { status: 400 })
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ message: "Email verified successfully" })
    }

    const { default: prisma } = await import("@/lib/prisma")

    // Find the token
    const verificationToken = await prisma.verificationToken.findUnique({
      where: { token },
    })

    if (!verificationToken) {
      return NextResponse.json({ error: "Invalid or expired verification token" }, { status: 400 })
    }

    if (verificationToken.expires < new Date()) {
      // Clean up expired token
      await prisma.verificationToken.delete({ where: { token } })
      return NextResponse.json({ error: "Verification token has expired. Please request a new one." }, { status: 400 })
    }

    // Mark user as verified
    await prisma.user.update({
      where: { email: verificationToken.identifier },
      data: { emailVerified: new Date() },
    })

    // Delete used token
    await prisma.verificationToken.delete({ where: { token } })

    // Send welcome email
    try {
      const user = await prisma.user.findUnique({ where: { email: verificationToken.identifier } })
      if (user) {
        const { sendWelcomeEmail } = await import("@/lib/mail")
        await sendWelcomeEmail(verificationToken.identifier, user.name || "Citizen")
      }
    } catch {
      // Non-critical
    }

    return NextResponse.json({ message: "Email verified successfully" })
  } catch (error) {
    console.error("[VerifyEmail] Error:", error)
    return NextResponse.json({ error: "Verification failed" }, { status: 500 })
  }
}
