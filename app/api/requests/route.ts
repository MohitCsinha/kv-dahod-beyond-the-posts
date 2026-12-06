import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/server/auth"
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit"
import { readDatabaseAsync, writeDatabaseAsync } from "@/lib/server/store"
import { isValidEmail, sanitizeText } from "@/lib/server/validation"

export async function GET() {
  const auth = await requireAdmin()
  if (auth.errorResponse) return auth.errorResponse

  const db = await readDatabaseAsync()
  return NextResponse.json({
    requests: db.requests,
    total: db.requests.length,
  })
}

export async function POST(request: Request) {
  const ip = getClientIp(request)
  const rl = checkRateLimit(`requests-post:${ip}`, 10, 60_000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests submitted. Please try again later." },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const type =
      body?.type === "removal" || body?.type === "correction"
        ? body.type
        : "general"
    const name = sanitizeText(body?.name, 100)
    const email = sanitizeText(body?.email, 120).toLowerCase()
    const frameNumber = sanitizeText(body?.frameNumber, 40)
    const message = sanitizeText(body?.message, 1200)

    if (!name || !isValidEmail(email) || !message) {
      return NextResponse.json(
        { error: "Name, valid email, and message details are required." },
        { status: 400 }
      )
    }

    const db = await readDatabaseAsync()
    const newRequest = {
      id: `req-${crypto.randomUUID().slice(0, 8)}`,
      type: type as "general" | "correction" | "removal",
      name,
      email,
      frameNumber: frameNumber || undefined,
      message,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    }

    db.requests.unshift(newRequest)
    await writeDatabaseAsync(db)

    return NextResponse.json({ request: newRequest }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}
