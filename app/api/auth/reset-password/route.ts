import crypto from "node:crypto"
import { NextResponse } from "next/server"
import {
  appendActivityLog,
  hashPassword,
  readDatabase,
  writeDatabase,
} from "@/lib/server/store"
import { sanitizeText } from "@/lib/server/validation"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const token = sanitizeText(body?.token, 128)
    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword : ""

    if (!token || newPassword.length < 8) {
      return NextResponse.json(
        { error: "Valid reset token and a password of at least 8 characters are required." },
        { status: 400 }
      )
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex")
    const db = readDatabase()
    const userIndex = db.users.findIndex(
      (u) =>
        u.resetTokenHash === tokenHash &&
        u.resetTokenExp &&
        u.resetTokenExp > Date.now()
    )

    if (userIndex === -1) {
      return NextResponse.json(
        { error: "Invalid or expired reset token." },
        { status: 400 }
      )
    }

    const user = db.users[userIndex]
    db.users[userIndex] = {
      ...user,
      passwordHash: hashPassword(newPassword),
      failedAttempts: 0,
      lockedUntil: undefined,
      resetTokenHash: undefined,
      resetTokenExp: undefined,
    }

    appendActivityLog(db, {
      actorId: user.id,
      actorEmail: user.email,
      action: "PASSWORD_RESET_COMPLETED",
      targetType: "auth",
      details: "Password updated via secure reset token.",
    })
    writeDatabase(db)

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    )
  }
}
