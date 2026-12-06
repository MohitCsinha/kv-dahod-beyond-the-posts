import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit"
import {
  appendActivityLog,
  readDatabase,
  writeDatabase,
} from "@/lib/server/store"
import { sanitizeText } from "@/lib/server/validation"

export async function POST(request: Request) {
  const ip = getClientIp(request)
  const rl = checkRateLimit(`auth-forgot:${ip}`, 5, 60_000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please try again later." },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const identifier = sanitizeText(
      body?.identifier ?? body?.email,
      120
    ).toLowerCase()

    if (!identifier) {
      return NextResponse.json(
        { error: "Email or username is required." },
        { status: 400 }
      )
    }

    const db = readDatabase()
    const userIndex = db.users.findIndex(
      (u) =>
        u.email.toLowerCase() === identifier ||
        (u.username && u.username.toLowerCase() === identifier)
    )

    if (userIndex !== -1) {
      const rawToken = crypto.randomBytes(24).toString("hex")
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex")

      db.users[userIndex] = {
        ...db.users[userIndex],
        resetTokenHash: tokenHash,
        resetTokenExp: Date.now() + 15 * 60 * 1000,
      }

      appendActivityLog(db, {
        actorId: db.users[userIndex].id,
        actorEmail: db.users[userIndex].email,
        action: "PASSWORD_RESET_REQUESTED",
        targetType: "auth",
        details: `Password reset token issued from ${ip}.`,
      })
      writeDatabase(db)
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an account matches that email or username, a password reset link has been issued.",
    })
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}
