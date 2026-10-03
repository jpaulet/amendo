import { NextRequest, NextResponse } from "next/server"

// POST /api/auth/verify-email — Verify email with token
export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json({ error: "Verification token is required" }, { status: 400 })
    }

    // Previously this returned "Email verified successfully" without touching
    // any account — a verification page that lies about verifying.
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Verification is temporarily unavailable. Please try again shortly." },
        { status: 503 },
      )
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

    // MEMBER -> CITIZEN. This rung was previously unreachable: nothing in the
    // codebase ever moved a user off the tier set at signup.
    try {
      const { promoteToCitizen } = await import("@/lib/identity/service")
      const user = await prisma.user.findUnique({ where: { email: verificationToken.identifier } })
      if (user) await promoteToCitizen(user.id)
    } catch (err) {
      // A failed promotion must not undo a successful verification.
      console.error("[VerifyEmail] tier promotion failed:", err)
    }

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
