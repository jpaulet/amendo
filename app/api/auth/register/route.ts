import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"

// POST /api/auth/register — Register a new user
export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 })
    }

    // Check if database is available
    if (!process.env.DATABASE_URL) {
      // Mock mode — return success without actually creating user
      return NextResponse.json({
        id: `user_${Date.now()}`,
        name,
        email,
        tier: "MEMBER",
        message: "Account created. Please check your email to verify your account.",
      }, { status: 201 })
    }

    // Production mode with Prisma
    const { default: prisma } = await import("@/lib/prisma")
    const bcrypt = await import("bcryptjs")

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        tier: "MEMBER",
        profile: { create: {} },
      },
    })

    // Create email verification token
    const token = crypto.randomBytes(32).toString("hex")
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      },
    })

    // Send verification email
    try {
      const { sendVerificationEmail } = await import("@/lib/mail")
      await sendVerificationEmail(email, token, name)
    } catch (mailError) {
      console.error("[Register] Failed to send verification email:", mailError)
      // Don't fail registration if email fails
    }

    // Log email sent
    try {
      await prisma.emailLog.create({
        data: {
          userId: user.id,
          to: email,
          subject: "Verify your email — Democracy Project",
          template: "verification",
          status: "SENT",
          sentAt: new Date(),
        },
      })
    } catch {
      // EmailLog model may not exist yet if migration hasn't run
    }

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      tier: user.tier,
      message: "Account created. Please check your email to verify your account.",
    }, { status: 201 })
  } catch (error) {
    console.error("[Register] Error:", error)
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 })
  }
}
