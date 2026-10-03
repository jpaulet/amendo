import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { clientKey, rateLimit, RateLimitError } from "@/lib/rate-limit"

// POST /api/auth/register — Register a new user
export async function POST(request: NextRequest) {
  try {
    // Unbounded registration is unbounded outbound mail, and free account
    // creation on a platform whose whole premise is one person = one vote.
    rateLimit(`register:${clientKey(request)}`, { limit: 5, windowSeconds: 3600 })

    const { name, email: rawEmail, password } = await request.json()

    // Sign-in looks accounts up by lowercased address, so store them that way.
    // Registering "Bob@Example.com" verbatim used to create an account that
    // could never be signed into.
    const email = typeof rawEmail === "string" ? rawEmail.toLowerCase().trim() : rawEmail

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 })
    }

    // No silent mock mode. Telling someone their account was created when no
    // account exists is worse than an outage.
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Registration is temporarily unavailable. Please try again shortly." },
        { status: 503 },
      )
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

    // The EmailLog entry is written inside sendMail(), with the status that
    // actually happened. This route used to write its own, hard-coded to SENT
    // and outside the send's try/catch — so failed and dry-run mail alike were
    // recorded as delivered.

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      tier: user.tier,
      message: "Account created. Please check your email to verify your account.",
    }, { status: 201 })
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds) } },
      )
    }
    console.error("[Register] Error:", error)
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 })
  }
}
