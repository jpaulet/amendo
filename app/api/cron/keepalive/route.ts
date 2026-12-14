// Daily touch of the database so a free-tier Postgres (Supabase pauses after
// a week idle) stays awake for reviewers. Called by Vercel Cron (vercel.json)
// with `Authorization: Bearer $CRON_SECRET`; middleware lets only that through.

import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  await prisma.$queryRaw`SELECT 1`
  return NextResponse.json({ ok: true })
}
