import { NextRequest, NextResponse } from "next/server"

// POST /api/auth/reset-password — Reset password with token
export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json()

    if (!token || !password) {
      return NextResponse.json({ error: "Token and new password are required" }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 })
    }

    // Never report a password change that did not happen.
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Password reset is temporarily unavailable. Please try again shortly." },
        { status: 503 },
      )
    }

    const { default: prisma } = await import("@/lib/prisma")
    const bcrypt = await import("bcryptjs")

    // Find the token
    const verificationToken = await prisma.verificationToken.findUnique({
      where: { token },
    })

    if (!verificationToken || !verificationToken.identifier.startsWith("reset:")) {
      return NextResponse.json({ error: "Invalid or expired reset token" }, { status: 400 })
    }

    if (verificationToken.expires < new Date()) {
      await prisma.verificationToken.delete({ where: { token } })
      return NextResponse.json({ error: "Reset token has expired. Please request a new one." }, { status: 400 })
    }

    const email = verificationToken.identifier.replace("reset:", "")

    // Update password
    const passwordHash = await bcrypt.hash(password, 12)
    await prisma.user.update({
      where: { email },
      data: { passwordHash },
    })

    // Delete used token
    await prisma.verificationToken.delete({ where: { token } })

    return NextResponse.json({ message: "Password reset successfully" })
  } catch (error) {
    console.error("[ResetPassword] Error:", error)
    return NextResponse.json({ error: "Password reset failed" }, { status: 500 })
  }
}
